import type { Role } from "@/data/profile";
import { maxNoteLength } from "@/data/requests";
import { isDate } from "@/lib/dates";
import { parseNumber } from "@/lib/parse-number";

const read = (form: FormData, name: string) =>
  String(form.get(name) ?? "").trim();

export type AdminDates = { from: string | null; until: string | null };

export type DateErrors = { adminFrom?: true; adminUntil?: true };

/** Both empty means forever. With one date, the other is needed too. */
export function validateAdminDates(form: FormData): {
  errors: DateErrors;
  dates: AdminDates;
} {
  const from = read(form, "adminFrom") || null;
  const until = read(form, "adminUntil") || null;
  const errors: DateErrors = {};
  if (from || until) {
    if (!from || !isDate(from)) errors.adminFrom = true;
    if (!until || !isDate(until) || (from && until < from))
      errors.adminUntil = true;
  }
  return { errors, dates: { from, until } };
}

export type AccountErrors = DateErrors & { role?: true; departmentId?: true };

export function validateAccountChange(form: FormData): {
  errors: AccountErrors;
  value: { role: Role; departmentId: number } & AdminDates;
} {
  const role = read(form, "role") as Role;
  const departmentId = Number(read(form, "departmentId"));
  const isAdmin = role === "admin";
  const { errors, dates } = isAdmin
    ? validateAdminDates(form)
    : { errors: {}, dates: { from: null, until: null } };
  const found: AccountErrors = { ...errors };
  if (!["employee", "supervisor", "manager", "admin"].includes(role))
    found.role = true;
  if (!Number.isSafeInteger(departmentId) || departmentId < 1)
    found.departmentId = true;
  return { errors: found, value: { role, departmentId, ...dates } };
}

/** 365 days. */
const maxHours = 8760;

export type DurationErrors = { amount?: true; reason?: true };

/** A number of hours or days, as hours. */
export function validateDuration(form: FormData): {
  errors: DurationErrors;
  hours: number;
} {
  const amount = parseNumber(read(form, "amount"));
  const hours = form.get("unit") === "days" ? amount * 24 : amount;
  const isValid = Number.isInteger(hours) && hours >= 1 && hours <= maxHours;
  return { errors: isValid ? {} : { amount: true }, hours };
}

export function validateSuspension(form: FormData) {
  const { errors, hours } = validateDuration(form);
  const reason = read(form, "reason");
  if (!reason || reason.length > maxNoteLength) errors.reason = true;
  return { errors, hours, reason };
}
