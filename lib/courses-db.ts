import "server-only";
import type { Course, CourseDetails } from "@/data/courses";
import type { Currency } from "@/data/requests";
import {
  departmentColumns,
  toDepartment,
  type DepartmentRecord,
} from "@/lib/departments-db";
import type { ActionResult } from "@/lib/save-result";
import { getSupabase } from "@/lib/supabase";

export const courseColumns = "title_en, title_ar, starts_on, days, cost, currency";

export type CourseRecord = {
  title_en: string;
  title_ar: string;
  starts_on: string;
  days: number;
  cost: number;
  currency: Currency;
};

export function toCourseDetails(record: CourseRecord): CourseDetails {
  return {
    title: { en: record.title_en, ar: record.title_ar },
    startsOn: record.starts_on,
    days: record.days,
    cost: record.cost,
    currency: record.currency,
  };
}

export function toCourseRecord(course: CourseDetails): CourseRecord {
  return {
    title_en: course.title.en,
    title_ar: course.title.ar,
    starts_on: course.startsOn,
    days: course.days,
    cost: course.cost,
    currency: course.currency,
  };
}

/**
 * Courses that start on or after the given date, soonest first.
 * The database leaves out courses for other departments.
 */
export async function listCourses(from: string): Promise<Course[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("courses")
    .select(`id, ${courseColumns}, departments (${departmentColumns})`)
    .gte("starts_on", from)
    .order("starts_on")
    .overrideTypes<
      (CourseRecord & { id: number; departments: DepartmentRecord | null })[],
      { merge: false }
    >();
  if (error) throw new Error(`Could not load courses: ${error.message}`);
  return data.map((record) => ({
    ...toCourseDetails(record),
    id: record.id,
    department: record.departments && toDepartment(record.departments),
  }));
}

/** Managers only. Without an ID it adds a course for everyone. */
export async function saveCourseDetails(
  course: CourseDetails,
  id: number | null,
): Promise<void> {
  const supabase = await getSupabase();
  const courses = supabase.from("courses");
  const record = toCourseRecord(course);
  const { error } = await (id === null
    ? courses.insert(record).select("id").single()
    : courses.update(record).eq("id", id).select("id").single());
  if (error) throw new Error(`Could not save the course: ${error.message}`);
}

/** Managers only. Requests for the course stay. */
export async function removeCourse(id: number): Promise<ActionResult> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("courses")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) throw new Error(`Could not delete the course: ${error.message}`);
  return data.length > 0 ? "done" : "failed";
}
