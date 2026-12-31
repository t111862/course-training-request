import type { Role } from "@/data/profile";

/** The pages of a dashboard. The first one is its home page. */
export const pages = [
  "requests",
  "courses",
  "departments",
  "archive",
  "people",
  "settings",
  "system",
  "log",
] as const;

export type PageName = (typeof pages)[number];

export const pagesOf: Record<Role, readonly PageName[]> = {
  employee: ["requests", "courses"],
  supervisor: ["requests", "courses", "archive"],
  manager: ["requests", "courses", "departments", "archive", "people", "settings"],
  admin: pages,
};

export function pagePath(locale: string, role: Role, page: PageName) {
  return page === "requests" ? `/${locale}/${role}` : `/${locale}/${role}/${page}`;
}
