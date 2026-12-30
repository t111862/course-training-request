import "server-only";
import type { Course } from "@/data/courses";
import type { Currency } from "@/data/requests";
import { getSupabase } from "@/lib/supabase";

type CourseRecord = {
  id: number;
  title_en: string;
  title_ar: string;
  starts_on: string;
  days: number;
  cost: number;
  currency: Currency;
};

/** Courses that start on or after the given date, soonest first. */
export async function listCourses(from: string): Promise<Course[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("courses")
    .select()
    .gte("starts_on", from)
    .order("starts_on")
    .overrideTypes<CourseRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load courses: ${error.message}`);
  return data.map((record) => ({
    id: record.id,
    title: { en: record.title_en, ar: record.title_ar },
    startsOn: record.starts_on,
    days: record.days,
    cost: record.cost,
    currency: record.currency,
  }));
}
