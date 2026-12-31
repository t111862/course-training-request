import "server-only";
import type {
  Audience,
  Course,
  CourseAudience,
  CourseDetails,
} from "@/data/courses";
import { getToday } from "@/lib/dates";
import {
  departmentColumns,
  toDepartment,
  type DepartmentRecord,
} from "@/lib/departments-db";
import type { Locale } from "@/lib/i18n";
import type { ActionResult } from "@/lib/save-result";
import { getSupabase } from "@/lib/supabase";

type CourseRecord = {
  id: number;
  title_en: string;
  title_ar: string;
  starts_on: string;
  days: number;
  cost: number | null;
  link: string | null;
  audience: Audience;
  department_id: number | null;
  departments: DepartmentRecord | null;
};

/**
 * Courses that have not started yet, soonest first.
 * The database leaves out courses that are not for the user.
 */
export async function listCourses(): Promise<Course[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("courses")
    .select(
      `id, title_en, title_ar, starts_on, days, cost, link, audience, department_id, departments (${departmentColumns})`,
    )
    .gte("starts_on", getToday())
    .order("starts_on")
    .order("id")
    .overrideTypes<CourseRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load courses: ${error.message}`);
  return data.map((record) => ({
    id: record.id,
    title: { en: record.title_en, ar: record.title_ar },
    startsOn: record.starts_on,
    days: record.days,
    cost: record.cost,
    link: record.link,
    audience: record.audience,
    departmentId: record.department_id,
    department: record.departments && toDepartment(record.departments),
  }));
}

/**
 * The manager and the admins only. Without an ID it adds a course.
 * An older course with two names only changes in the language of the page.
 */
export async function saveCourse(
  course: CourseDetails,
  { audience, departmentId }: CourseAudience,
  id: number | null,
  locale: Locale,
): Promise<void> {
  const supabase = await getSupabase();
  const courses = supabase.from("courses");
  const record = {
    starts_on: course.startsOn,
    days: course.days,
    cost: course.cost,
    link: course.link,
    audience,
    department_id: departmentId,
  };
  const bothNames = { title_en: course.name, title_ar: course.name };

  if (id === null) {
    const { error } = await courses.insert({ ...record, ...bothNames });
    if (error) throw new Error(`Could not save the course: ${error.message}`);
    return;
  }
  const old = await courses
    .select("title_en, title_ar")
    .eq("id", id)
    .single<{ title_en: string; title_ar: string }>();
  if (old.error) throw new Error(`Could not load the course: ${old.error.message}`);
  const names =
    old.data.title_en === old.data.title_ar
      ? bothNames
      : { [`title_${locale}`]: course.name };
  const { error } = await supabase
    .from("courses")
    .update({ ...record, ...names })
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw new Error(`Could not save the course: ${error.message}`);
}

/** The manager and the admins only. Requests for the course stay. */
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
