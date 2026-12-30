import type { Department, Employee } from "@/data/employees";
import type { Currency, RequestStatus } from "@/data/requests";
import type { Locale } from "@/lib/i18n";

export type CourseDetails = {
  title: Record<Locale, string>;
  startsOn: string;
  days: number;
  cost: number;
  currency: Currency;
};

/** A course on the Available page, from the Supabase table `courses`. */
export type Course = CourseDetails & {
  id: number;
  /** Null when everyone can see the course. */
  department: Department | null;
};

/** A new course or an edit that a supervisor sent, from the table `course_changes`. */
export type CourseChange = CourseDetails & {
  id: number;
  isNew: boolean;
  /** The course as it is now. Null for a new course. */
  current: CourseDetails | null;
  sender: Employee;
  department: Department;
  submittedOn: string;
  status: RequestStatus;
};
