import {
  audiences,
  type CourseAudience,
  type CourseDetails,
} from "@/data/courses";
import { maxNoteLength } from "@/data/requests";
import { getToday, isDate } from "@/lib/dates";
import { parseNumber } from "@/lib/parse-number";

export const maxCourseLength = 120;
export const maxLinkLength = 500;
export const maxDays = 365;

export const courseFields = [
  "name",
  "startsOn",
  "days",
  "link",
  "cost",
  "audience",
  "departmentId",
  "note",
] as const;

export type CourseErrors = Partial<
  Record<(typeof courseFields)[number] | "files", true>
>;

const read = (form: FormData, name: string) =>
  String(form.get(name) ?? "").trim();

/** Only web links, so a link can never run a script. */
function isLink(text: string) {
  return (
    text.length <= maxLinkLength &&
    /^https?:\/\/\S+$/i.test(text) &&
    URL.canParse(text)
  );
}

/** Null when the text is empty. */
export function readNote(form: FormData, name = "note") {
  return read(form, name) || null;
}

export function validateCourse(form: FormData): {
  errors: CourseErrors;
  course: CourseDetails;
} {
  const cost = read(form, "cost");
  const course = {
    name: read(form, "name").replace(/\s+/g, " "),
    startsOn: read(form, "startsOn"),
    days: parseNumber(read(form, "days")),
    link: read(form, "link").replace(/^https?:/i, (start) => start.toLowerCase()),
    cost: cost ? parseNumber(cost) : null,
  };
  const errors: CourseErrors = {};
  if (!course.name || course.name.length > maxCourseLength) errors.name = true;
  if (!isDate(course.startsOn) || course.startsOn < getToday())
    errors.startsOn = true;
  if (!Number.isInteger(course.days) || course.days < 1 || course.days > maxDays)
    errors.days = true;
  if (!isLink(course.link)) errors.link = true;
  if (course.cost !== null && !(course.cost >= 0 && course.cost <= 99_999))
    errors.cost = true;
  if ((readNote(form)?.length ?? 0) > maxNoteLength) errors.note = true;
  return { errors, course };
}

/** Null when nothing, or a department without its name, was chosen. */
export function validateAudience(form: FormData): {
  errors: CourseErrors;
  audience: CourseAudience | null;
} {
  const audience = audiences.find((item) => item === form.get("audience"));
  if (!audience) return { errors: { audience: true }, audience: null };
  if (audience !== "department")
    return { errors: {}, audience: { audience, departmentId: null } };
  const departmentId = Number(form.get("departmentId"));
  if (!Number.isSafeInteger(departmentId) || departmentId < 1)
    return { errors: { departmentId: true }, audience: null };
  return { errors: {}, audience: { audience, departmentId } };
}
