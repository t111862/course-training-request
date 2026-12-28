import { currencies, sampleEmployees } from "@/data/requests";
import type { NewRequest } from "@/lib/request-store";

export const maxCourseLength = 120;

export const requestFields = [
  "employee",
  "course",
  "startsOn",
  "days",
  "cost",
] as const;

export type RequestFieldName = (typeof requestFields)[number];

export type RequestErrors = Partial<Record<RequestFieldName, true>>;

/** Accepts Arabic digits (٠-٩) and separators as well as 0-9. */
function parseNumber(text: string) {
  const plain = text
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/٫/g, ".")
    .replace(/[,٬]/g, "");
  return /^\d+(\.\d{1,3})?$/.test(plain) ? Number(plain) : NaN;
}

/** Today's date in the user's own time zone, as YYYY-MM-DD. */
export function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function validateRequest(
  form: FormData,
  today: string,
): { errors: RequestErrors; request: NewRequest | null } {
  const read = (name: RequestFieldName) => String(form.get(name) ?? "").trim();

  const person = sampleEmployees.find(
    (item) => String(item.number) === read("employee"),
  );
  const course = read("course");
  const startsOn = read("startsOn");
  const days = parseNumber(read("days"));
  const cost = parseNumber(read("cost"));
  const currency = currencies.find((item) => item === form.get("currency"));

  const errors: RequestErrors = {};
  if (!person) errors.employee = true;
  if (!course || course.length > maxCourseLength) errors.course = true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startsOn) || startsOn < today)
    errors.startsOn = true;
  if (!Number.isInteger(days) || days < 1 || days > 365) errors.days = true;
  if (!currency || !(cost >= 0 && cost <= 99_999)) errors.cost = true;

  if (!person || !currency || Object.keys(errors).length > 0) {
    return { errors, request: null };
  }
  return {
    errors,
    request: {
      employee: person.name,
      department: person.department,
      // The course is typed once, so both languages show the same text.
      course: { en: course, ar: course },
      startsOn,
      days,
      cost,
      currency,
    },
  };
}
