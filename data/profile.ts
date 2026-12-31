import type { Department, Employee } from "@/data/employees";

/** The dashboards. New accounts are employees. */
export const roles = ["employee", "supervisor", "manager", "admin"] as const;

export type Role = (typeof roles)[number];

export function isRole(value: string | undefined): value is Role {
  return roles.some((role) => role === value);
}

/** Employees and supervisors send requests. The manager and the admins publish courses. */
export const canRequest = (role: Role) =>
  role === "employee" || role === "supervisor";
export const canManage = (role: Role) => role === "manager" || role === "admin";

/** The signed-in user, from the Supabase table `profiles`. */
export type Profile = {
  /** The record that the user's requests belong to. */
  employeeId: number;
  /** As typed, for the edit form. */
  name: string;
  displayName: Employee["name"];
  email: string;
  department: Department;
  /** The user can look around, but not send requests. */
  isArchived: boolean;
  extension: string;
  role: Role;
  /** Where the photo is saved. Null when there is none. */
  photo: string | null;
  /** When the account was created. */
  createdAt: string;
  /** The sign-in before this one. Null on the first visit. */
  lastLoginAt: string | null;
};

/** One account on the People page. Only admins get the last four. */
export type Account = {
  employeeId: number;
  name: Employee["name"];
  /** As it was typed, for the form that edits it. */
  savedName: string;
  /** Only the admins get it. */
  extension: string | null;
  role: Role;
  departmentId: number;
  department: Department;
  photo: string | null;
  createdAt: string;
  isMe: boolean;
  email: string | null;
  suspension: { until: string; reason: string } | null;
  adminFrom: string | null;
  adminUntil: string | null;
};
