"use server";

import { createAccount, listAccounts, runAdminFunction } from "@/lib/accounts-db";
import { listDepartments } from "@/lib/departments-db";
import { deletePhotoFile } from "@/lib/photos-db";
import { getProfile } from "@/lib/profiles-db";
import { runAction, runSave } from "@/lib/run-action";
import type { ActionResult, SaveResult } from "@/lib/save-result";
import {
  hasErrors,
  isStrongEnough,
  readPassword,
  validateProfile,
  validateSignUp,
  type ProfileErrors,
  type SignUpErrors,
} from "@/lib/validate-account";
import {
  validateAccountChange,
  validateAdminDates,
  validateDuration,
  validateSuspension,
  type AccountErrors,
  type DateErrors,
  type DurationErrors,
} from "@/lib/validate-admin";

// The database functions check that the caller is an admin, or the manager.

/** Turns an employee into a supervisor. */
export async function promoteEmployee(employee: number): Promise<ActionResult> {
  return runAction(() => runAdminFunction("promote_employee", { employee }));
}

export async function changeAccount(
  employee: number,
  form: FormData,
): Promise<SaveResult<AccountErrors>> {
  return runSave<AccountErrors>(async () => {
    const { errors, value } = validateAccountChange(form);
    if (hasErrors(errors)) return errors;
    await runAdminFunction("set_account", {
      employee,
      new_role: value.role,
      new_department_id: value.departmentId,
      new_admin_from: value.from,
      new_admin_until: value.until,
    });
  });
}

/** The name, department and extension of someone else's account. */
export async function editProfileOf(
  employee: number,
  form: FormData,
): Promise<SaveResult<ProfileErrors>> {
  return runSave<ProfileErrors>(async () => {
    const { errors, value } = validateProfile(form);
    if (hasErrors(errors)) return errors;
    await runAdminFunction("edit_profile", {
      employee,
      new_name: value.name,
      new_department: value.department,
      new_extension: value.extension,
    });
  });
}

export type NewAdminErrors = SignUpErrors & DateErrors;

/** Signs up the account, then makes it an admin. */
export async function addAdmin(
  form: FormData,
): Promise<SaveResult<NewAdminErrors>> {
  return runSave<NewAdminErrors>(async () => {
    const { errors, value } = validateSignUp(form);
    const { errors: dateErrors, dates } = validateAdminDates(form);
    const found = { ...errors, ...dateErrors };
    if (hasErrors(found)) return found;
    const me = await getProfile();
    if (me?.role !== "admin") throw new Error("Only admins can add admins");

    const created = await createAccount(value);
    if (created === "taken") return { email: true, taken: true };
    if (created === "weak") return { password: true };

    const [accounts, departments] = await Promise.all([
      listAccounts(),
      listDepartments(),
    ]);
    const account = accounts.find(
      ({ email }) => email === value.email.toLowerCase(),
    );
    const department = departments.find(({ en }) => en === value.department);
    if (!account || !department) throw new Error("The new admin was not found");
    await runAdminFunction("set_account", {
      employee: account.employeeId,
      new_role: "admin",
      new_department_id: department.id,
      new_admin_from: dates.from,
      new_admin_until: dates.until,
    });
  });
}

export async function resetPassword(
  employee: number,
  form: FormData,
): Promise<SaveResult<{ password?: true }>> {
  return runSave<{ password?: true }>(async () => {
    const password = readPassword(form);
    if (!isStrongEnough(password)) return { password: true };
    await runAdminFunction("reset_password", {
      employee,
      new_password: password,
    });
  });
}

/** Never the manager's account. The database checks this. */
export async function deleteAccountOf(employee: number): Promise<ActionResult> {
  return runAction(async () => {
    const account = (await listAccounts()).find(
      ({ employeeId }) => employeeId === employee,
    );
    await runAdminFunction("delete_account", { employee });
    // The account is already gone, so a photo that stays is not an error.
    if (account?.photo) await deletePhotoFile(account.photo).catch(console.error);
  });
}

export async function suspendManager(
  form: FormData,
): Promise<SaveResult<DurationErrors>> {
  return runSave<DurationErrors>(async () => {
    const { errors, hours, reason } = validateSuspension(form);
    if (hasErrors(errors)) return errors;
    await runAdminFunction("suspend_manager", { hours, reason });
  });
}

export async function endSuspension(): Promise<ActionResult> {
  return runAction(() => runAdminFunction("end_suspension"));
}

export async function startMaintenance(
  form: FormData,
): Promise<SaveResult<DurationErrors>> {
  return runSave<DurationErrors>(async () => {
    const { errors, hours } = validateDuration(form);
    if (hasErrors(errors)) return errors;
    await runAdminFunction("set_maintenance", { hours });
  });
}

export async function endMaintenance(): Promise<ActionResult> {
  return runAction(() => runAdminFunction("set_maintenance", { hours: null }));
}
