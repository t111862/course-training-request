import type { Employee } from "@/data/employees";

// The requests are in the Supabase table `training_requests`. Made-up data only.

export const requestStatuses = ["pending", "approved", "rejected"] as const;

export type RequestStatus = (typeof requestStatuses)[number];

/** The first one is the default in the New request form. */
export const currencies = ["KWD", "USD"] as const;

export type Currency = (typeof currencies)[number];

/** A file sent with a request. */
export type Attachment = { id: number; name: string; bytes: number };

export type TrainingRequest = {
  id: string;
  employee: Employee;
  /** As the employee typed it, in either language. */
  course: string;
  /** Only set when the course is not in the page's language. */
  translatedCourse?: string;
  submittedOn: string;
  startsOn: string;
  days: number;
  cost: number;
  currency: Currency;
  status: RequestStatus;
  attachments: Attachment[];
  /** True when the signed-in user may approve or reject it. */
  canDecide: boolean;
};
