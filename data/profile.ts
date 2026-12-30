import type { Department, Employee } from "@/data/employees";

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
};
