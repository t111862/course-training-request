import "server-only";
import { createClient } from "@supabase/supabase-js";
import { translateName } from "@/data/employees";
import type { Account, Role } from "@/data/profile";
import { getSupabase } from "@/lib/supabase";
import { getSupabaseConfig } from "@/lib/supabase-config";
import type { NewAccount } from "@/lib/validate-account";

type AccountRecord = {
  employee_id: number;
  name: string;
  role: Role;
  department_id: number;
  department_en: string;
  department_ar: string;
  photo_path: string | null;
  created_at: string;
  email: string | null;
  extension: string | null;
  suspended_until: string | null;
  suspension_reason: string | null;
  admin_from: string | null;
  admin_until: string | null;
  is_me: boolean;
};

/** The manager and the admins only. */
export async function listAccounts(): Promise<Account[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc("list_accounts");
  if (error) throw new Error(`Could not load the accounts: ${error.message}`);
  return (data as AccountRecord[]).map((record) => ({
    employeeId: record.employee_id,
    name: translateName(record.name),
    savedName: record.name,
    extension: record.extension,
    role: record.role,
    departmentId: record.department_id,
    department: { en: record.department_en, ar: record.department_ar },
    photo: record.photo_path,
    createdAt: record.created_at,
    isMe: record.is_me,
    email: record.email,
    suspension: record.suspended_until
      ? { until: record.suspended_until, reason: record.suspension_reason ?? "" }
      : null,
    adminFrom: record.admin_from,
    adminUntil: record.admin_until,
  }));
}

/** Calls one of the database functions that check the caller's role themselves. */
export async function runAdminFunction(
  name:
    | "promote_employee"
    | "set_account"
    | "edit_profile"
    | "reset_password"
    | "delete_account"
    | "suspend_manager"
    | "end_suspension"
    | "set_maintenance",
  values: Record<string, string | number | null> = {},
): Promise<void> {
  const supabase = await getSupabase();
  const { error } = await supabase.rpc(name, values);
  if (error) throw new Error(`${name}: ${error.message}`);
}

/** A connection of its own, so the user's session and cookies stay as they are. */
function getSeparateClient() {
  const { url, key } = getSupabaseConfig();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function isPasswordOf(email: string, password: string) {
  const supabase = getSeparateClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.code === "invalid_credentials") return false;
  if (error) throw new Error(`Could not check the password: ${error.message}`);
  await supabase.auth.signOut({ scope: "local" });
  return true;
}

/**
 * Signs up a new account without touching the admin's own session.
 * Returns "taken" or "weak" when Supabase refuses the email or the password.
 */
export async function createAccount({
  email,
  password,
  ...details
}: NewAccount): Promise<"saved" | "taken" | "weak"> {
  const supabase = getSeparateClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: details },
  });
  if (error?.code === "user_already_exists" || error?.code === "email_exists")
    return "taken";
  if (error?.code === "weak_password") return "weak";
  if (error) throw new Error(`Could not create the account: ${error.message}`);
  // The new account must not stay signed in anywhere.
  await supabase.auth.signOut();
  return "saved";
}
