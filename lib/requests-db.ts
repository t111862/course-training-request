import "server-only";
import type { Profile } from "@/data/profile";
import type {
  Currency,
  RequestStatus,
  TrainingRequest,
} from "@/data/requests";
import {
  employeeColumns,
  toEmployee,
  type EmployeeRecord,
} from "@/lib/employees-db";
import type { ActionResult } from "@/lib/save-result";
import { getSupabase } from "@/lib/supabase";
import type { NewRequest } from "@/lib/validate-request";

type RequestRecord = {
  id: number;
  employees: EmployeeRecord;
  course: string;
  starts_on: string;
  days: number;
  cost: number;
  currency: Currency;
  status: RequestStatus;
  submitted_on: string;
};

/** Each request comes with its employee from the `employees` table. */
const requestColumns = `*, employees (${employeeColumns})`;

function toRequest(record: RequestRecord, user: Profile): TrainingRequest {
  return {
    id: `TR-${record.id}`,
    employee: toEmployee(record.employees),
    course: record.course,
    submittedOn: record.submitted_on,
    startsOn: record.starts_on,
    days: record.days,
    cost: record.cost,
    currency: record.currency,
    status: record.status,
    // The list only holds what the user may see. The database checks this again.
    canDecide:
      record.status === "pending" &&
      (user.role === "manager" ||
        (user.role === "supervisor" &&
          record.employees.emp_id !== user.employeeId)),
  };
}

/**
 * Newest first. The database returns an employee's own requests, those of a
 * supervisor's department, or all of them for a manager.
 */
export async function listRequests(user: Profile): Promise<TrainingRequest[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("training_requests")
    .select(requestColumns)
    .order("id", { ascending: false })
    .overrideTypes<RequestRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load requests: ${error.message}`);
  return data.map((record) => toRequest(record, user));
}

/**
 * The database fills in the number, the pending status and the submitted date.
 * It refuses a request for anyone but the signed-in user.
 */
export async function insertRequest(
  request: NewRequest,
  user: Profile,
): Promise<TrainingRequest> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("training_requests")
    .insert({
      employee_number: user.employeeId,
      course: request.course,
      starts_on: request.startsOn,
      days: request.days,
      cost: request.cost,
      currency: request.currency,
    })
    .select(requestColumns)
    .single<RequestRecord>();
  if (error) throw new Error(`Could not save the request: ${error.message}`);
  return toRequest(data, user);
}

/** Supervisors for their employees, managers for everyone. */
export async function setRequestStatus(
  id: number,
  status: RequestStatus,
): Promise<ActionResult> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("training_requests")
    .update({ status })
    .eq("id", id)
    .select("id");
  if (error) throw new Error(`Could not save the decision: ${error.message}`);
  // Nothing is updated when someone already decided.
  return data.length > 0 ? "done" : "failed";
}
