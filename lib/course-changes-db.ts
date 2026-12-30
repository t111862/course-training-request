import "server-only";
import type { CourseChange, CourseDetails } from "@/data/courses";
import type { RequestStatus } from "@/data/requests";
import {
  courseColumns,
  toCourseDetails,
  toCourseRecord,
  type CourseRecord,
} from "@/lib/courses-db";
import {
  departmentColumns,
  toDepartment,
  type DepartmentRecord,
} from "@/lib/departments-db";
import {
  employeeColumns,
  toEmployee,
  type EmployeeRecord,
} from "@/lib/employees-db";
import type { ActionResult } from "@/lib/save-result";
import { getSupabase } from "@/lib/supabase";

type ChangeRecord = CourseRecord & {
  id: number;
  course_id: number | null;
  status: RequestStatus;
  submitted_on: string;
  courses: CourseRecord | null;
  employees: EmployeeRecord;
  departments: DepartmentRecord;
};

/** A supervisor gets their own changes, a manager all of them. Waiting ones come first. */
export async function listCourseChanges(): Promise<CourseChange[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("course_changes")
    .select(
      `id, course_id, status, submitted_on, ${courseColumns}, courses (${courseColumns}), employees (${employeeColumns}), departments (${departmentColumns})`,
    )
    .order("id", { ascending: false })
    .overrideTypes<ChangeRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load course changes: ${error.message}`);

  const isPending = (change: CourseChange) => change.status === "pending";
  return data
    .map((record) => ({
      ...toCourseDetails(record),
      id: record.id,
      isNew: record.course_id === null,
      current: record.courses && toCourseDetails(record.courses),
      sender: toEmployee(record.employees),
      department: toDepartment(record.departments),
      submittedOn: record.submitted_on,
      status: record.status,
    }))
    .sort((a, b) => Number(isPending(b)) - Number(isPending(a)));
}

/** Supervisors only. Returns "waiting" when the course already has a pending change. */
export async function insertCourseChange(
  course: CourseDetails,
  courseId: number | null,
): Promise<"saved" | "waiting"> {
  const supabase = await getSupabase();
  const { error } = await supabase
    .from("course_changes")
    .insert({ ...toCourseRecord(course), course_id: courseId })
    .select("id")
    .single();
  // 23505: one pending change per course.
  if (error?.code === "23505") return "waiting";
  if (error) throw new Error(`Could not send the course: ${error.message}`);
  return "saved";
}

/** Managers only. The database updates the course when a change is approved. */
export async function setChangeStatus(
  id: number,
  status: RequestStatus,
): Promise<ActionResult> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("course_changes")
    .update({ status })
    .eq("id", id)
    .select("id");
  if (error) throw new Error(`Could not save the decision: ${error.message}`);
  // Nothing is updated when someone already decided.
  return data.length > 0 ? "done" : "failed";
}
