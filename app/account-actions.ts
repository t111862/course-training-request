"use server";

import { refresh } from "next/cache";
import { canRequest } from "@/data/profile";
import { isPasswordOf } from "@/lib/accounts-db";
import { maxPhotoBytes } from "@/lib/photo";
import { removePhoto, replacePhoto } from "@/lib/photos-db";
import { getProfile, updateProfile } from "@/lib/profiles-db";
import type { ActionResult, SaveResult } from "@/lib/save-result";
import { getSecondsLeft } from "@/lib/session";
import { getSupabase } from "@/lib/supabase";
import { hasContentOf } from "@/lib/validate-attachments";
import {
  hasErrors,
  readPassword,
  validateProfile,
  validateSignIn,
  validateSignUp,
  type ProfileErrors,
  type SignInErrors,
  type SignUpErrors,
} from "@/lib/validate-account";

export async function signIn(
  form: FormData,
): Promise<SaveResult<SignInErrors>> {
  const { errors, value } = validateSignIn(form);
  if (hasErrors(errors)) return { status: "invalid", errors };

  try {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.signInWithPassword(value);
    if (!error) return { status: "saved" };
    if (error.code === "invalid_credentials")
      return { status: "invalid", errors: { wrong: true } };
    if (error.code === "email_not_confirmed")
      return { status: "invalid", errors: { unconfirmed: true } };
    throw error;
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

/** The database creates the profile together with the account. */
export async function signUp(
  form: FormData,
): Promise<SaveResult<SignUpErrors>> {
  const { errors, value } = validateSignUp(form);
  if (hasErrors(errors)) return { status: "invalid", errors };

  const { email, password, ...details } = value;
  try {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: details },
    });
    if (data.session) return { status: "saved" };
    // Only when "Confirm email" is on in Supabase.
    if (!error) return { status: "invalid", errors: { unconfirmed: true } };
    if (error.code === "user_already_exists" || error.code === "email_exists")
      return { status: "invalid", errors: { email: true, taken: true } };
    if (error.code === "email_address_invalid")
      return { status: "invalid", errors: { email: true } };
    if (error.code === "weak_password")
      return { status: "invalid", errors: { password: true } };
    throw error;
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

export async function saveProfile(
  form: FormData,
): Promise<SaveResult<ProfileErrors>> {
  const { errors, value } = validateProfile(form);
  if (hasErrors(errors)) return { status: "invalid", errors };

  try {
    if ((await updateProfile(value)) === "unknown-department")
      return { status: "invalid", errors: { department: true } };
    refresh();
    return { status: "saved" };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

/** The browser already made the photo a small JPEG. This refuses anything else. */
export async function savePhoto(form: FormData): Promise<ActionResult> {
  const photo = form.get("photo");
  if (!(photo instanceof File) || photo.size > maxPhotoBytes) return "failed";
  try {
    if (!hasContentOf("jpg", new Uint8Array(await photo.arrayBuffer())))
      return "failed";
    const profile = await getProfile();
    if (!profile) return "failed";
    await replacePhoto(photo, profile.employeeId, profile.photo);
    refresh();
    return "done";
  } catch (error) {
    console.error(error);
    return "failed";
  }
}

export async function deletePhoto(): Promise<ActionResult> {
  try {
    const profile = await getProfile();
    if (!profile) return "failed";
    if (profile.photo) await removePhoto(profile.photo);
    refresh();
    return "done";
  } catch (error) {
    console.error(error);
    return "failed";
  }
}

export type PasskeyResult = "ok" | "wrong" | "locked" | "signed-out" | "failed";

/** Opens the session for 1 hour. After three wrong tries it is signed out. */
export async function sendPasskey(form: FormData): Promise<PasskeyResult> {
  try {
    const supabase = await getSupabase();
    const { data, error } = await supabase.rpc("verify_passkey", {
      passkey: String(form.get("passkey") ?? ""),
    });
    if (error) throw error;
    const result = data as PasskeyResult;
    if (result === "locked" || result === "signed-out") {
      await supabase.auth.signOut({ scope: "local" });
    }
    return result;
  } catch (error) {
    console.error(error);
    return "failed";
  }
}

/** Signs out on this device only. */
export async function signOut(timedOut = false): Promise<void> {
  const supabase = await getSupabase();
  const { error } = await supabase.rpc("end_session", { timed_out: timedOut });
  if (error) console.error(error);
  // The session is already gone. This clears the cookies.
  await supabase.auth.signOut({ scope: "local" });
}

/** Another tab may have resumed the session. Null when the server cannot tell. */
export async function loadSecondsLeft(): Promise<number | null> {
  try {
    return await getSecondsLeft();
  } catch (error) {
    console.error(error);
    return null;
  }
}

/** Another hour. Returns its seconds, or 0 when the session was already over. */
export async function resumeSession(): Promise<number> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc("resume_session");
  if (error) throw new Error(`Could not resume the session: ${error.message}`);
  if (!data) return 0;
  // A new token as well, because the old one lasts an hour too.
  const { error: refreshError } = await supabase.auth.refreshSession();
  if (refreshError) console.error(refreshError);
  return Math.floor((Date.parse(data as string) - Date.now()) / 1000);
}

export type DeleteAccountErrors = { password?: true; needed?: true };

/** Needs the password again. The database checks it. */
export async function deleteAccount(
  form: FormData,
): Promise<SaveResult<DeleteAccountErrors>> {
  const password = readPassword(form);
  if (!password) return { status: "invalid", errors: { password: true } };

  try {
    const profile = await getProfile();
    if (!profile) return { status: "failed" };
    if (!(await isPasswordOf(profile.email, password)))
      return { status: "invalid", errors: { password: true } };

    const supabase = await getSupabase();
    // The photo goes first: without the account nobody may remove it.
    // The manager and the last admin stay, and keep their photo.
    if (profile.photo && canRequest(profile.role))
      await removePhoto(profile.photo);
    const { data, error } = await supabase.rpc("delete_own_account", {
      password,
    });
    if (error) throw error;
    if (data === "wrong")
      return { status: "invalid", errors: { password: true } };
    if (data === "needed") return { status: "invalid", errors: { needed: true } };
    if (data !== "done") return { status: "failed" };
    // Clears the cookies. The account's sessions are already gone.
    await supabase.auth.signOut({ scope: "local" });
    return { status: "saved" };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}
