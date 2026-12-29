import "server-only";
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

function toRequest(record: RequestRecord): TrainingRequest {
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
  };
}

/** All requests, newest first. */
export async function listRequests(): Promise<TrainingRequest[]> {
  const { data, error } = await getSupabase()
    .from("training_requests")
    .select(requestColumns)
    .order("id", { ascending: false })
    .overrideTypes<RequestRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load requests: ${error.message}`);
  return data.map(toRequest);
}

/**
 * The database fills in the number, the pending status and the submitted date.
 * Returns "unknown-employee" when the employee is not saved in the database.
 */
export async function insertRequest(
  request: NewRequest,
): Promise<TrainingRequest | "unknown-employee"> {
  const { data, error } = await getSupabase()
    .from("training_requests")
    .insert({
      employee_number: request.employeeId,
      course: request.course,
      starts_on: request.startsOn,
      days: request.days,
      cost: request.cost,
      currency: request.currency,
    })
    .select(requestColumns)
    .single<RequestRecord>();
  // 23503: the employee must exist in the employees table.
  if (error?.code === "23503") return "unknown-employee";
  if (error) throw new Error(`Could not save the request: ${error.message}`);
  return toRequest(data);
}
