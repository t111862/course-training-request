import "server-only";
import {
  getEmployee,
  type Currency,
  type RequestStatus,
  type TrainingRequest,
} from "@/data/requests";
import { getSupabase } from "@/lib/supabase";
import type { NewRequest } from "@/lib/validate-request";

type RequestRecord = {
  id: number;
  employee_number: number;
  course: string;
  starts_on: string;
  days: number;
  cost: number;
  currency: Currency;
  status: RequestStatus;
  submitted_on: string;
};

function toRequest(record: RequestRecord): TrainingRequest {
  const { name, department } = getEmployee(record.employee_number);
  return {
    id: `TR-${record.id}`,
    employee: name,
    department,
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
    .select()
    .order("id", { ascending: false })
    .overrideTypes<RequestRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load requests: ${error.message}`);
  return data.map(toRequest);
}

/** The database fills in the number, the pending status and the submitted date. */
export async function insertRequest(request: NewRequest): Promise<TrainingRequest> {
  const { data, error } = await getSupabase()
    .from("training_requests")
    .insert({
      employee_number: request.employeeNumber,
      course: request.course,
      starts_on: request.startsOn,
      days: request.days,
      cost: request.cost,
      currency: request.currency,
    })
    .select()
    .single<RequestRecord>();
  if (error) throw new Error(`Could not save the request: ${error.message}`);
  return toRequest(data);
}
