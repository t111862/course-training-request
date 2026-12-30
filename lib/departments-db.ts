import "server-only";
import type { Department, SavedDepartment } from "@/data/employees";
import type { ActionResult } from "@/lib/save-result";
import { getSupabase } from "@/lib/supabase";

export const departmentColumns = "name_en, name_ar";

export type DepartmentRecord = { name_en: string; name_ar: string };

export function toDepartment(record: DepartmentRecord): Department {
  return { en: record.name_en, ar: record.name_ar };
}

/** Every saved department, oldest first. */
export async function listDepartments(): Promise<SavedDepartment[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("departments")
    .select(`id, ${departmentColumns}`)
    .order("id")
    .overrideTypes<(DepartmentRecord & { id: number })[], { merge: false }>();
  if (error) throw new Error(`Could not load departments: ${error.message}`);
  return data.map((record) => ({ id: record.id, ...toDepartment(record) }));
}

/**
 * Managers only. Without an ID it adds a department.
 * Returns "taken" when another department already has one of the names.
 */
export async function saveDepartment(
  department: Department,
  id: number | null,
): Promise<Department | "taken"> {
  const supabase = await getSupabase();
  const departments = supabase.from("departments");
  const record = { name_en: department.en, name_ar: department.ar };
  const { data, error } = await (id === null
    ? departments.insert(record)
    : departments.update(record).eq("id", id)
  )
    .select(departmentColumns)
    .single<DepartmentRecord>();
  // 23505: both names must be unique.
  if (error?.code === "23505") return "taken";
  if (error) throw new Error(`Could not save the department: ${error.message}`);
  return toDepartment(data);
}

/** Managers only. Returns "in-use" while employees or courses belong to the department. */
export async function removeDepartment(id: number): Promise<ActionResult> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("departments")
    .delete()
    .eq("id", id)
    .select("id");
  // 23503: other tables still point to it.
  if (error?.code === "23503") return "in-use";
  if (error) throw new Error(`Could not delete the department: ${error.message}`);
  return data.length > 0 ? "done" : "failed";
}
