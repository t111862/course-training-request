import type { Employee } from "@/data/employees";

// The requests are in the Supabase table `training_requests`. Made-up data only.

/** `accepted` means the supervisor said yes and the manager decides next. */
export const requestStatuses = [
  "pending",
  "accepted",
  "approved",
  "rejected",
] as const;

export type RequestStatus = (typeof requestStatuses)[number];

/** A file sent with a request. */
export type Attachment = { id: number; name: string; bytes: number };

/** The database leaves out the notes that the user may not read. */
export type RequestNote = {
  author: "requester" | "supervisor" | "manager";
  text: string;
};

export const maxNoteLength = 500;

export type TrainingRequest = {
  /** As shown in the list, such as "TR-1013". */
  id: string;
  number: number;
  employee: Employee;
  /** As typed, in either language. */
  course: string;
  /** Only set when the course has another name in the page's language. */
  translatedCourse?: string;
  isMachineTranslated?: boolean;
  isSuggestion: boolean;
  link: string | null;
  submittedOn: string;
  startsOn: string;
  days: number;
  /** In KWD. Null when it is not known. */
  cost: number | null;
  status: RequestStatus;
  notes: RequestNote[];
  attachments: Attachment[];
  /** The decision that the signed-in user may take now. */
  decision: "supervisor" | "manager" | null;
};
