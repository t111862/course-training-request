"use server";

import { refresh } from "next/cache";
import { maxPhotoBytes } from "@/lib/photo";
import { deletePhotoFile, removePhoto, replacePhoto } from "@/lib/photos-db";
import { getProfile, updateProfile } from "@/lib/profiles-db";
import type { ActionResult, SaveResult } from "@/lib/save-result";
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

/** Signs out on this device only. */
export async function signOut(): Promise<void> {
  const supabase = await getSupabase();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) console.error(error);
}

/** Needs the password again. The database checks that it was just typed. */
export async function deleteAccount(
  form: FormData,
): Promise<SaveResult<{ password?: true }>> {
  const password = readPassword(form);
  if (!password) return { status: "invalid", errors: { password: true } };

  try {
    const supabase = await getSupabase();
    const { data } = await supabase.auth.getClaims();
    const email = data?.claims.email;
    if (!email) return { status: "failed" };

    const login = await supabase.auth.signInWithPassword({ email, password });
    if (login.error?.code === "invalid_credentials")
      return { status: "invalid", errors: { password: true } };
    if (login.error) throw login.error;

    // The photo goes first: without the account nobody may remove it.
    const profile = await getProfile();
    if (profile?.photo) await deletePhotoFile(profile.photo);

    const { error } = await supabase.rpc("delete_own_account");
    if (error) throw error;
    // Clears the cookies. The account's sessions are already gone.
    await supabase.auth.signOut({ scope: "local" });
    return { status: "saved" };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}
