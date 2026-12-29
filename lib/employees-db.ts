import "server-only";
import { translateName, type Employee } from "@/data/employees";
import {
  departmentColumns,
  toDepartment,
  type DepartmentRecord,
} from "@/lib/departments-db";
import { getSupabase } from "@/lib/supabase";
import type { NewEmployee } from "@/lib/validate-employee";

/** Each employee comes with both names of the department. */
export const employeeColumns = `emp_id, emp_name, departments (${departmentColumns})` as const;

export type EmployeeRecord = {
  emp_id: number;
  emp_name: string;
  departments: DepartmentRecord;
};

export function toEmployee(record: EmployeeRecord): Employee {
  return {
    id: record.emp_id,
    name: translateName(record.emp_name),
    department: toDepartment(record.departments),
  };
}

/** Every saved employee, by ID. */
export async function listEmployees(): Promise<Employee[]> {
  const { data, error } = await getSupabase()
    .from("employees")
    .select(employeeColumns)
    .order("emp_id")
    .overrideTypes<EmployeeRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load employees: ${error.message}`);
  return data.map(toEmployee);
}

/**
 * Returns "taken" when another employee already has the ID, and
 * "unknown-department" when the department is not saved in the database.
 */
export async function insertEmployee(
  employee: NewEmployee,
): Promise<Employee | "taken" | "unknown-department"> {
  const { data, error } = await getSupabase()
    .from("employees")
    .insert({
      emp_id: employee.id,
      emp_name: employee.name,
      emp_deprmnt: employee.department,
    })
    .select(employeeColumns)
    .single<EmployeeRecord>();
  // 23505: the ID must be unique.
  if (error?.code === "23505") return "taken";
  // 23503: the department must exist in the departments table.
  if (error?.code === "23503") return "unknown-department";
  if (error) throw new Error(`Could not save the employee: ${error.message}`);
  return toEmployee(data);
}
