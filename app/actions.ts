"use server";

import { refresh } from "next/cache";
import type { Department, Employee } from "@/data/employees";
import type { Profile } from "@/data/profile";
import type { TrainingRequest } from "@/data/requests";
import { insertDepartment, listDepartments } from "@/lib/departments-db";
import { insertEmployee } from "@/lib/employees-db";
import { getProfile } from "@/lib/profiles-db";
import { insertRequest } from "@/lib/requests-db";
import {
  validateDepartment,
  type DepartmentErrors,
} from "@/lib/validate-department";
import { validateEmployee, type EmployeeErrors } from "@/lib/validate-employee";
import {
  getToday,
  validateRequest,
  type RequestErrors,
} from "@/lib/validate-request";

export type CreateRequestResult =
  | { status: "saved"; request: TrainingRequest }
  | { status: "invalid"; errors: RequestErrors }
  | { status: "failed" };

export type CreateEmployeeResult =
  | { status: "saved"; employee: Employee }
  | { status: "invalid"; errors: EmployeeErrors }
  | { status: "failed" };

export type CreateDepartmentResult =
  | { status: "saved"; department: Department }
  | { status: "invalid"; errors: DepartmentErrors }
  | { status: "failed" };

// The request always belongs to the signed-in user. The database checks this too.
export async function createRequest(
  form: FormData,
): Promise<CreateRequestResult> {
  // Checked again here, because the checks in the browser can be skipped.
  const { errors, request } = validateRequest(form, getToday());
  if (!request) return { status: "invalid", errors };

  try {
    const profile = await getProfile();
    if (!profile) return { status: "failed" };
    const saved = await insertRequest(request, profile.employeeId);
    refresh();
    return { status: "saved", request: saved };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

// Any signed-in user can add employees and departments.
export async function createEmployee(
  form: FormData,
): Promise<CreateEmployeeResult> {
  const { errors, employee } = validateEmployee(form);
  if (!employee) return { status: "invalid", errors };

  try {
    const saved = await insertEmployee(employee);
    if (saved === "taken") {
      return { status: "invalid", errors: { idTaken: true } };
    }
    if (saved === "unknown-department") {
      return { status: "invalid", errors: { department: true } };
    }
    return { status: "saved", employee: saved };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

/** The user shown in the request popup. Null when the profile cannot be loaded. */
export async function loadProfile(): Promise<Profile | null> {
  try {
    return await getProfile();
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function createDepartment(
  form: FormData,
): Promise<CreateDepartmentResult> {
  const { errors, department } = validateDepartment(form);
  if (!department) return { status: "invalid", errors };

  try {
    const saved = await insertDepartment(department);
    if (saved === "taken") {
      return { status: "invalid", errors: { taken: true } };
    }
    return { status: "saved", department: saved };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

/** The departments offered in the employee popup. Null when they cannot be loaded. */
export async function loadDepartments(): Promise<Department[] | null> {
  try {
    return await listDepartments();
  } catch (error) {
    console.error(error);
    return null;
  }
}
