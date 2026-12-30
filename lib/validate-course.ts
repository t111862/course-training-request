import type { CourseDetails } from "@/data/courses";
import { detectLanguage } from "@/lib/detect-language";
import { maxCourseLength, validateRequest } from "@/lib/validate-request";

export const courseFields = [
  "titleEn",
  "titleAr",
  "startsOn",
  "days",
  "cost",
] as const;

/** `waiting` is only found by the database. */
export type CourseErrors = Partial<
  Record<(typeof courseFields)[number] | "waiting", true>
>;

/** The same rules as a course request, with a name in each language. */
export function validateCourse(
  form: FormData,
  today: string,
): { errors: CourseErrors; course: CourseDetails | null } {
  const read = (name: string) =>
    String(form.get(name) ?? "")
      .trim()
      .replace(/\s+/g, " ");
  const en = read("titleEn");
  const ar = read("titleAr");

  const details = new FormData();
  for (const name of ["startsOn", "days", "cost", "currency"]) {
    details.set(name, read(name));
  }
  details.set("course", en);
  const { errors: found, request } = validateRequest(details, today);

  const errors: CourseErrors = {};
  if (detectLanguage(en) !== "en" || en.length > maxCourseLength)
    errors.titleEn = true;
  if (detectLanguage(ar) !== "ar" || ar.length > maxCourseLength)
    errors.titleAr = true;
  if (found.startsOn) errors.startsOn = true;
  if (found.days) errors.days = true;
  if (found.cost) errors.cost = true;

  if (!request || Object.keys(errors).length > 0) {
    return { errors, course: null };
  }
  const { startsOn, days, cost, currency } = request;
  return { errors, course: { title: { en, ar }, startsOn, days, cost, currency } };
}
