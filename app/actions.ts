"use server";

import { refresh } from "next/cache";
import type { Department, Employee } from "@/data/employees";
import type { TrainingRequest } from "@/data/requests";
import { insertDepartment, listDepartments } from "@/lib/departments-db";
import { insertEmployee, listEmployees } from "@/lib/employees-db";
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

// There is no sign-in yet, so anyone who can open the app can add a request.
export async function createRequest(
  form: FormData,
): Promise<CreateRequestResult> {
  // Checked again here, because the checks in the browser can be skipped.
  const { errors, request } = validateRequest(form, getToday());
  if (!request) return { status: "invalid", errors };

  try {
    const saved = await insertRequest(request);
    if (saved === "unknown-employee") {
      return { status: "invalid", errors: { employee: true } };
    }
    refresh();
    return { status: "saved", request: saved };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

// The same goes for employees and departments, until sign-in is added.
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

/** The employees offered in the request popup. Null when they cannot be loaded. */
export async function loadEmployees(): Promise<Employee[] | null> {
  try {
    return await listEmployees();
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
