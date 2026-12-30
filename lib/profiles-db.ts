import "server-only";
import { cache } from "react";
import { translateName } from "@/data/employees";
import type { Profile, Role } from "@/data/profile";
import {
  departmentColumns,
  toDepartment,
  type DepartmentRecord,
} from "@/lib/departments-db";
import { getSupabase } from "@/lib/supabase";
import type { ProfileDetails } from "@/lib/validate-account";

type ProfileRecord = {
  employee_id: number;
  name: string;
  extension: string;
  role: Role;
  departments: DepartmentRecord;
};

async function getUser() {
  const supabase = await getSupabase();
  const { data } = await supabase.auth.getClaims();
  return { supabase, claims: data?.claims };
}

/**
 * The signed-in user's profile. Null when signed out or when the account is deleted.
 * Loaded once per page, however many components ask for it.
 */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const { supabase, claims } = await getUser();
  if (!claims) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select(`employee_id, name, extension, role, departments (${departmentColumns})`)
    .eq("id", claims.sub)
    .maybeSingle<ProfileRecord>();
  if (error) throw new Error(`Could not load the profile: ${error.message}`);
  if (!data) return null;
  return {
    employeeId: data.employee_id,
    name: data.name,
    displayName: translateName(data.name),
    email: claims.email ?? "",
    department: toDepartment(data.departments),
    extension: data.extension,
    role: data.role,
  };
});

/** The database updates `modification_at` and the employee record by itself. */
export async function updateProfile(
  details: ProfileDetails,
): Promise<"saved" | "unknown-department"> {
  const { supabase, claims } = await getUser();
  if (!claims) throw new Error("Could not save the profile: signed out");

  const department = await supabase
    .from("departments")
    .select("id")
    .eq("name_en", details.department)
    .maybeSingle<{ id: number }>();
  if (department.error) {
    throw new Error(`Could not load departments: ${department.error.message}`);
  }
  if (!department.data) return "unknown-department";

  const { error } = await supabase
    .from("profiles")
    .update({
      name: details.name,
      department_id: department.data.id,
      extension: details.extension,
    })
    .eq("id", claims.sub)
    .select("id")
    .single();
  if (error) throw new Error(`Could not save the profile: ${error.message}`);
  return "saved";
}
