import "server-only";
import type { Department, SavedDepartment } from "@/data/employees";
import type { DepartmentRemoval } from "@/lib/save-result";
import { getSupabase } from "@/lib/supabase";

export const departmentColumns = "name_en, name_ar";

export type DepartmentRecord = { name_en: string; name_ar: string };

export function toDepartment(record: DepartmentRecord): Department {
  return { en: record.name_en, ar: record.name_ar };
}

/**
 * Oldest first. The archive holds the archived ones that the user may see:
 * a supervisor's own, or all of them for the manager and the admins.
 */
export async function listDepartments(
  isArchive = false,
): Promise<SavedDepartment[]> {
  const supabase = await getSupabase();
  const departments = supabase
    .from("departments")
    .select(`id, ${departmentColumns}`);
  const { data, error } = await (isArchive
    ? departments.not("archived_at", "is", null)
    : departments.is("archived_at", null)
  )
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

/** The database checks for open requests first, then deletes or archives. */
export async function removeDepartment(id: number): Promise<DepartmentRemoval> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc("remove_department", {
    department_id: id,
  });
  if (error) throw new Error(`Could not delete the department: ${error.message}`);
  return data as DepartmentRemoval;
}
