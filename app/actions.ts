"use server";

import { refresh } from "next/cache";
import type { Department, Employee } from "@/data/employees";
import type { Profile } from "@/data/profile";
import type { TrainingRequest } from "@/data/requests";
import {
  insertCourseChange,
  setChangeStatus,
} from "@/lib/course-changes-db";
import { removeCourse, saveCourseDetails } from "@/lib/courses-db";
import {
  listDepartments,
  removeDepartment,
  saveDepartment,
} from "@/lib/departments-db";
import { insertEmployee } from "@/lib/employees-db";
import { getProfile } from "@/lib/profiles-db";
import { insertRequest, setRequestStatus } from "@/lib/requests-db";
import type { ActionResult, SaveResult } from "@/lib/save-result";
import { validateCourse, type CourseErrors } from "@/lib/validate-course";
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

export type SaveDepartmentResult =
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
    const saved = await insertRequest(request, profile);
    refresh();
    return { status: "saved", request: saved };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

// Only managers can add employees and departments. The database checks the role.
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

/** Without an ID it adds a department. */
export async function submitDepartment(
  id: number | null,
  form: FormData,
): Promise<SaveDepartmentResult> {
  const { errors, department } = validateDepartment(form);
  if (!department) return { status: "invalid", errors };

  try {
    const saved = await saveDepartment(department, id);
    if (saved === "taken") {
      return { status: "invalid", errors: { taken: true } };
    }
    refresh();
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

/**
 * A manager's course is saved at once. A supervisor's course waits for a manager.
 * Without an ID it is a new course.
 */
export async function submitCourse(
  id: number | null,
  form: FormData,
): Promise<SaveResult<CourseErrors>> {
  const { errors, course } = validateCourse(form, getToday());
  if (!course) return { status: "invalid", errors };

  try {
    const profile = await getProfile();
    if (profile?.role === "manager") {
      await saveCourseDetails(course, id);
    } else if (profile?.role === "supervisor") {
      if ((await insertCourseChange(course, id)) === "waiting") {
        return { status: "invalid", errors: { waiting: true } };
      }
    } else {
      return { status: "failed" };
    }
    refresh();
    return { status: "saved" };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

/** Runs a one-click change, then reloads the lists. */
async function runAction(
  change: () => Promise<ActionResult>,
): Promise<ActionResult> {
  try {
    const result = await change();
    if (result === "done") refresh();
    return result;
  } catch (error) {
    console.error(error);
    return "failed";
  }
}

export async function deleteCourse(id: number): Promise<ActionResult> {
  return runAction(() => removeCourse(id));
}

export async function deleteDepartment(id: number): Promise<ActionResult> {
  return runAction(() => removeDepartment(id));
}

/** The ID is as shown in the list, such as "TR-1013". */
export async function decideRequest(
  id: string,
  approve: boolean,
): Promise<ActionResult> {
  const number = Number(id.replace("TR-", ""));
  return runAction(() =>
    setRequestStatus(number, approve ? "approved" : "rejected"),
  );
}

export async function decideCourseChange(
  id: number,
  approve: boolean,
): Promise<ActionResult> {
  return runAction(() => setChangeStatus(id, approve ? "approved" : "rejected"));
}
