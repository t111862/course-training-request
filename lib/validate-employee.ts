import { parseNumber } from "@/lib/parse-number";

export type NewEmployee = { id: number; name: string; department: string };

/** Six digits at most, so a 12-digit civil ID is never accepted. */
export const maxEmployeeId = 999_999;
export const maxNameLength = 80;

export const employeeFields = ["id", "name", "department"] as const;

export type EmployeeFieldName = (typeof employeeFields)[number];

/** `idTaken` is only found by the database. */
export type EmployeeErrors = Partial<
  Record<EmployeeFieldName | "idTaken", true>
>;

export function validateEmployee(form: FormData): {
  errors: EmployeeErrors;
  employee: NewEmployee | null;
} {
  const read = (name: EmployeeFieldName) => String(form.get(name) ?? "").trim();

  const id = parseNumber(read("id"));
  const name = read("name");
  const department = read("department");

  const errors: EmployeeErrors = {};
  if (!Number.isInteger(id) || id < 1 || id > maxEmployeeId) errors.id = true;
  if (!name || name.length > maxNameLength) errors.name = true;
  // The database refuses a department that is not in the departments table.
  if (!department) errors.department = true;

  return {
    errors,
    employee:
      Object.keys(errors).length > 0 ? null : { id, name, department },
  };
}
