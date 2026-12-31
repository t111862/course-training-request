import type { Department } from "@/data/employees";
import type { Locale } from "@/lib/i18n";

/** Who sees a course. */
export const audiences = ["everyone", "supervisors", "department"] as const;

export type Audience = (typeof audiences)[number];

export type CourseAudience = {
  audience: Audience;
  /** Only for the audience `department`. */
  departmentId: number | null;
};

/** What the course form sends. */
export type CourseDetails = {
  name: string;
  startsOn: string;
  days: number;
  link: string;
  /** In KWD. Null when it is not known. */
  cost: number | null;
};

/** A course on the Courses page, from the Supabase table `courses`. */
export type Course = Omit<CourseDetails, "name" | "link"> &
  CourseAudience & {
    id: number;
    /** The same in both languages unless the course was saved with two names. */
    title: Record<Locale, string>;
    link: string | null;
    department: Department | null;
  };
