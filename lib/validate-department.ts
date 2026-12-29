import type { Department } from "@/data/employees";
import { detectLanguage } from "@/lib/detect-language";

export const maxDepartmentLength = 80;

export const departmentFields = ["nameEn", "nameAr"] as const;

export type DepartmentFieldName = (typeof departmentFields)[number];

/** `taken` is only found by the database. */
export type DepartmentErrors = Partial<
  Record<DepartmentFieldName | "taken", true>
>;

/** Each name must be in its own language, so both sites read correctly. */
export function validateDepartment(form: FormData): {
  errors: DepartmentErrors;
  department: Department | null;
} {
  const read = (name: DepartmentFieldName) =>
    String(form.get(name) ?? "")
      .trim()
      .replace(/\s+/g, " ");
  const en = read("nameEn");
  const ar = read("nameAr");

  const errors: DepartmentErrors = {};
  if (detectLanguage(en) !== "en" || en.length > maxDepartmentLength)
    errors.nameEn = true;
  if (detectLanguage(ar) !== "ar" || ar.length > maxDepartmentLength)
    errors.nameAr = true;

  return {
    errors,
    department: Object.keys(errors).length > 0 ? null : { en, ar },
  };
}
