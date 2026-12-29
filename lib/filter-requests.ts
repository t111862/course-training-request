import type { RequestStatus, TrainingRequest } from "@/data/requests";
import type { Locale } from "@/lib/i18n";

export type StatusFilterValue = RequestStatus | "all";

/** Ignores case, Arabic diacritics and common Arabic spelling variants. */
function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

export function searchRequests(
  requests: TrainingRequest[],
  query: string,
  locale: Locale,
) {
  const term = normalize(query);
  return requests.filter((request) =>
    [
      request.id,
      request.course,
      request.translatedCourse ?? "",
      String(request.employee.id),
      request.employee.name[locale],
      request.employee.department[locale],
    ].some((field) => normalize(field).includes(term)),
  );
}
