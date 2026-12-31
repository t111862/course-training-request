import "server-only";
import type { CourseAudience, CourseDetails } from "@/data/courses";
import type {
  RequestNote,
  RequestStatus,
  TrainingRequest,
} from "@/data/requests";
import type { UploadedFile } from "@/lib/attachments-db";
import {
  employeeColumns,
  toEmployee,
  type EmployeeRecord,
} from "@/lib/employees-db";
import type { ActionResult } from "@/lib/save-result";
import { getSupabase } from "@/lib/supabase";

type RequestRecord = {
  id: number;
  employees: EmployeeRecord;
  course: string;
  course_id: number | null;
  is_suggestion: boolean;
  link: string | null;
  starts_on: string;
  days: number;
  cost: number | null;
  status: RequestStatus;
  submitted_on: string;
  decision: TrainingRequest["decision"];
  request_attachments: { id: number; name: string; size_bytes: number }[];
  request_notes: { author: RequestNote["author"]; note: string }[];
};

/** `decision` is worked out by the database for the signed-in user. */
const requestColumns = `id, course, course_id, is_suggestion, link, starts_on, days, cost, status, submitted_on, decision, employees (${employeeColumns}), request_attachments (id, name, size_bytes), request_notes (author, note)`;

const noteOrder: RequestNote["author"][] = ["requester", "supervisor", "manager"];

function toRequest(record: RequestRecord): TrainingRequest {
  return {
    id: `TR-${record.id}`,
    number: record.id,
    employee: toEmployee(record.employees),
    course: record.course,
    isSuggestion: record.is_suggestion,
    link: record.link,
    submittedOn: record.submitted_on,
    startsOn: record.starts_on,
    days: record.days,
    cost: record.cost,
    status: record.status,
    notes: record.request_notes
      .map(({ author, note }) => ({ author, text: note }))
      .sort((a, b) => noteOrder.indexOf(a.author) - noteOrder.indexOf(b.author)),
    attachments: record.request_attachments
      .map(({ id, name, size_bytes }) => ({ id, name, bytes: size_bytes }))
      .sort((a, b) => a.id - b.id),
    decision: record.decision,
  };
}

/**
 * Newest first. The database returns an employee's own requests, those of a
 * supervisor's department too, or all of them for the manager and the admins.
 */
export async function listRequests(): Promise<TrainingRequest[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("training_requests")
    .select(requestColumns)
    .order("id", { ascending: false })
    .overrideTypes<RequestRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load requests: ${error.message}`);
  return data.map(toRequest);
}

/** The user's requests that are not declined, by course. These cannot be sent again. */
export async function listOpenRequests(
  employeeId: number,
): Promise<Map<number, RequestStatus>> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("training_requests")
    .select("course_id, status")
    .eq("employee_number", employeeId)
    .neq("status", "rejected")
    .not("course_id", "is", null)
    .overrideTypes<
      { course_id: number; status: RequestStatus }[],
      { merge: false }
    >();
  if (error) throw new Error(`Could not load requests: ${error.message}`);
  return new Map(data.map(({ course_id, status }) => [course_id, status]));
}

export type RequestItem = {
  course: number;
  note: string | null;
  files: UploadedFile[];
};

/** All requests are saved together with their files, or none. */
export async function insertRequests(items: RequestItem[]): Promise<void> {
  const supabase = await getSupabase();
  const { error } = await supabase.rpc("request_courses", { items });
  if (error) throw new Error(`Could not save the requests: ${error.message}`);
}

export async function insertSuggestion(
  course: CourseDetails,
  note: string | null,
  files: UploadedFile[],
): Promise<void> {
  const supabase = await getSupabase();
  const { error } = await supabase.rpc("suggest_course", {
    name: course.name,
    starts_on: course.startsOn,
    days: course.days,
    link: course.link,
    cost: course.cost,
    note,
    files,
  });
  if (error) throw new Error(`Could not save the suggestion: ${error.message}`);
}

/** The database knows whose turn it is. The audience is only for an approved suggestion. */
export async function saveDecision(
  id: number,
  approve: boolean,
  note: string | null,
  audience: CourseAudience | null,
): Promise<ActionResult> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc("decide_request", {
    request_id: id,
    approve,
    note,
    audience: audience?.audience ?? null,
    department_id: audience?.departmentId ?? null,
  });
  if (error) throw new Error(`Could not save the decision: ${error.message}`);
  // False when someone already decided.
  return data ? "done" : "failed";
}
