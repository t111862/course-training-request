import "server-only";
import type { Department } from "@/data/employees";
import { getSupabase } from "@/lib/supabase";

export const departmentColumns = "name_en, name_ar";

export type DepartmentRecord = { name_en: string; name_ar: string };

export function toDepartment(record: DepartmentRecord): Department {
  return { en: record.name_en, ar: record.name_ar };
}

/** Every saved department, oldest first. */
export async function listDepartments(): Promise<Department[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("departments")
    .select(departmentColumns)
    .order("id")
    .overrideTypes<DepartmentRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load departments: ${error.message}`);
  return data.map(toDepartment);
}

/** Returns "taken" when a department already has one of the names. */
export async function insertDepartment(
  department: Department,
): Promise<Department | "taken"> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("departments")
    .insert({ name_en: department.en, name_ar: department.ar })
    .select(departmentColumns)
    .single<DepartmentRecord>();
  // 23505: both names must be unique.
  if (error?.code === "23505") return "taken";
  if (error) throw new Error(`Could not save the department: ${error.message}`);
  return toDepartment(data);
}
