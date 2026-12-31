"use server";

import type { AttachmentType } from "@/data/attachments";
import type { Department, Employee } from "@/data/employees";
import {
  listAttachmentTypes,
  removeFiles,
  saveAttachmentTypes,
  uploadFiles,
  type UploadedFile,
} from "@/lib/attachments-db";
import { removeCourse, saveCourse } from "@/lib/courses-db";
import { removeDepartment, saveDepartment } from "@/lib/departments-db";
import { insertEmployee } from "@/lib/employees-db";
import { defaultLocale, hasLocale } from "@/lib/i18n";
import { markAllRead } from "@/lib/notifications-db";
import { getProfile } from "@/lib/profiles-db";
import {
  insertRequests,
  insertSuggestion,
  saveDecision,
  type RequestItem,
} from "@/lib/requests-db";
import { runAction, runSave } from "@/lib/run-action";
import type {
  ActionResult,
  DepartmentRemoval,
  SaveResult,
} from "@/lib/save-result";
import { hasErrors } from "@/lib/validate-account";
import {
  hasContentOf,
  readExtension,
  validateAttachmentTypes,
  validateFiles,
  type AttachmentSettingErrors,
  type FileError,
} from "@/lib/validate-attachments";
import { maxNoteLength } from "@/data/requests";
import {
  readNote,
  validateAudience,
  validateCourse,
  type CourseErrors,
} from "@/lib/validate-course";
import {
  validateDepartment,
  type DepartmentErrors,
} from "@/lib/validate-department";
import { validateEmployee, type EmployeeErrors } from "@/lib/validate-employee";
import { refresh } from "next/cache";

// Every form is checked again here, because the checks in the browser can be skipped.
// Who may do what is checked by the database.

export type CreateEmployeeResult =
  | { status: "saved"; employee: Employee }
  | { status: "invalid"; errors: EmployeeErrors }
  | { status: "failed" };

export type SaveDepartmentResult =
  | { status: "saved"; department: Department }
  | { status: "invalid"; errors: DepartmentErrors }
  | { status: "failed" };

const readFiles = (form: FormData, name: string) =>
  form.getAll(name).filter((item): item is File => item instanceof File);

/** Uses the settings of this moment. The manager may have just changed them. */
async function checkFiles(
  files: File[],
  types: AttachmentType[],
): Promise<FileError | undefined> {
  if (files.length === 0) return;
  const error = validateFiles(files, types);
  if (error) return error;
  for (const file of files) {
    const extension = readExtension(file.name);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!extension || !hasContentOf(extension, bytes)) return "content";
  }
}

/** Uploads the files of each request, saves them all, or cleans up. */
async function saveWithFiles(
  groups: File[][],
  save: (uploaded: UploadedFile[][]) => Promise<void>,
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Could not save: signed out");
  const uploaded: UploadedFile[][] = [];
  try {
    for (const files of groups) {
      uploaded.push(await uploadFiles(files, profile.employeeId));
    }
    await save(uploaded);
  } catch (error) {
    await removeFiles(uploaded.flat());
    throw error;
  }
}

export type RequestCoursesErrors = { files?: true; note?: true };

/** One request for each chosen course. The fields of a course end with its ID. */
export async function requestCourses(
  form: FormData,
): Promise<SaveResult<RequestCoursesErrors>> {
  return runSave<RequestCoursesErrors>(async () => {
    const ids = [...new Set(form.getAll("course").map(Number))];
    const types = await listAttachmentTypes();
    const groups = ids.map((id) => readFiles(form, `files-${id}`));
    const notes = ids.map((id) => readNote(form, `note-${id}`));
    if (notes.some((note) => (note?.length ?? 0) > maxNoteLength))
      return { note: true };
    for (const files of groups) {
      if (await checkFiles(files, types)) return { files: true };
    }
    await saveWithFiles(groups, (uploaded) =>
      insertRequests(
        ids.map((course, index): RequestItem => ({
          course,
          note: notes[index],
          files: uploaded[index],
        })),
      ),
    );
  });
}

/** An employee's or a supervisor's idea for a new course. */
export async function suggestCourse(
  form: FormData,
): Promise<SaveResult<CourseErrors>> {
  return runSave<CourseErrors>(async () => {
    const { errors, course } = validateCourse(form);
    if (hasErrors(errors)) return errors;
    const files = readFiles(form, "files");
    if (await checkFiles(files, await listAttachmentTypes()))
      return { files: true };
    await saveWithFiles([files], ([uploaded]) =>
      insertSuggestion(course, readNote(form), uploaded),
    );
  });
}

/** The manager's course is published at once. Without an ID it is a new one. */
export async function publishCourse(
  id: number | null,
  locale: string,
  form: FormData,
): Promise<SaveResult<CourseErrors>> {
  return runSave<CourseErrors>(async () => {
    const { errors, course } = validateCourse(form);
    const chosen = validateAudience(form);
    const found = { ...errors, ...chosen.errors };
    if (hasErrors(found) || !chosen.audience) return found;
    await saveCourse(
      course,
      chosen.audience,
      id,
      hasLocale(locale) ? locale : defaultLocale,
    );
  });
}

export async function deleteCourse(id: number): Promise<ActionResult> {
  return runAction(() => removeCourse(id));
}

/** An approved suggestion also needs its audience. */
export async function decideRequest(
  id: number,
  approve: boolean,
  needsAudience: boolean,
  form: FormData,
): Promise<SaveResult<CourseErrors>> {
  return runSave<CourseErrors>(async () => {
    const note = readNote(form);
    if ((note?.length ?? 0) > maxNoteLength) return { note: true };
    const chosen = needsAudience ? validateAudience(form) : null;
    if (chosen && !chosen.audience) return chosen.errors;
    const result = await saveDecision(id, approve, note, chosen?.audience ?? null);
    if (result === "failed") throw new Error(`Request ${id} was already decided`);
  });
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
    if (saved === "taken") return { status: "invalid", errors: { taken: true } };
    refresh();
    return { status: "saved", department: saved };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

export async function deleteDepartment(id: number): Promise<DepartmentRemoval> {
  try {
    const result = await removeDepartment(id);
    refresh();
    return result;
  } catch (error) {
    console.error(error);
    return "failed";
  }
}

export async function createEmployee(
  form: FormData,
): Promise<CreateEmployeeResult> {
  const { errors, employee } = validateEmployee(form);
  if (!employee) return { status: "invalid", errors };

  try {
    const saved = await insertEmployee(employee);
    if (saved === "taken")
      return { status: "invalid", errors: { idTaken: true } };
    if (saved === "unknown-department")
      return { status: "invalid", errors: { department: true } };
    return { status: "saved", employee: saved };
  } catch (error) {
    console.error(error);
    return { status: "failed" };
  }
}

export async function submitAttachmentTypes(
  form: FormData,
): Promise<SaveResult<AttachmentSettingErrors>> {
  return runSave<AttachmentSettingErrors>(async () => {
    const { errors, types } = validateAttachmentTypes(form);
    if (hasErrors(errors)) return errors;
    await saveAttachmentTypes(types);
  });
}

export async function readNotifications(): Promise<ActionResult> {
  return runAction(markAllRead);
}
