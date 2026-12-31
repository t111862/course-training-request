/** The kinds that the database sends. */
export const notificationKinds = [
  "request_new",
  "request_final",
  "request_accepted",
  "request_approved",
  "request_rejected",
  "team_approved",
  "team_rejected",
  "course_new",
  "role_changed",
  "department_archived",
  "account_new",
  "password_reset",
] as const;

export type NotificationKind = (typeof notificationKinds)[number];

export type Details = Record<string, string | number | boolean | null>;

export type Notification = {
  id: number;
  kind: NotificationKind;
  details: Details;
  createdAt: string;
  isRead: boolean;
};

export type LogEntry = {
  id: number;
  createdAt: string;
  /** Null when the system did it. */
  person: string | null;
  role: string | null;
  action: string;
  details: Details;
};
