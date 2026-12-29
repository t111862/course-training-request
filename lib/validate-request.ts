import { currencies, type Currency } from "@/data/requests";
import { parseNumber } from "@/lib/parse-number";

/** What the form sends. The database adds the rest. */
export type NewRequest = {
  employeeId: number;
  course: string;
  startsOn: string;
  days: number;
  cost: number;
  currency: Currency;
};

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

/** Today's date in Kuwait as YYYY-MM-DD, the same in the browser and on the server. */
export function getToday() {
  // Kuwait is always 3 hours ahead of UTC.
  return new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function validateRequest(
  form: FormData,
  today: string,
): { errors: RequestErrors; request: NewRequest | null } {
  const read = (name: RequestFieldName) => String(form.get(name) ?? "").trim();

  // The database refuses an ID that is not in the employees table.
  const employeeId = Number(read("employee"));
  const course = read("course");
  const startsOn = read("startsOn");
  const days = parseNumber(read("days"));
  const cost = parseNumber(read("cost"));
  const currency = currencies.find((item) => item === form.get("currency"));

  const errors: RequestErrors = {};
  if (!Number.isSafeInteger(employeeId) || employeeId < 1)
    errors.employee = true;
  if (!course || course.length > maxCourseLength) errors.course = true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startsOn) || startsOn < today)
    errors.startsOn = true;
  if (!Number.isInteger(days) || days < 1 || days > 365) errors.days = true;
  if (!currency || !(cost >= 0 && cost <= 99_999)) errors.cost = true;

  if (!currency || Object.keys(errors).length > 0) {
    return { errors, request: null };
  }
  return {
    errors,
    request: {
      employeeId,
      course,
      startsOn,
      days,
      cost,
      currency,
    },
  };
}
