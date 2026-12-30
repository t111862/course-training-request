import type { Department, Employee } from "@/data/employees";

/** New accounts are employees. Other roles are given in the Supabase dashboard. */
export type Role = "employee" | "supervisor" | "manager";

/** The signed-in user, from the Supabase table `profiles`. */
export type Profile = {
  /** The record that the user's requests belong to. */
  employeeId: number;
  /** As typed, for the edit form. */
  name: string;
  displayName: Employee["name"];
  email: string;
  department: Department;
  extension: string;
  role: Role;
  /** Where the photo is saved. Null when there is none. */
  photo: string | null;
  /** When the account was created. */
  createdAt: string;
};
