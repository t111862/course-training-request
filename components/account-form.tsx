"use client";

import { useState } from "react";
import { changeAccount } from "@/app/admin-actions";
import { AdminDateFields } from "@/components/admin-date-fields";
import { FormAlert } from "@/components/form-alert";
import { FormButtons } from "@/components/form-buttons";
import { useClosePopup } from "@/components/popup";
import { SelectField } from "@/components/select-field";
import type { SavedDepartment } from "@/data/employees";
import { roles, type Account, type Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { fillText } from "@/lib/fill-text";
import type { Locale } from "@/lib/i18n";
import { setNotice } from "@/lib/notice";
import { useSaveForm } from "@/lib/use-save-form";
import { validateAccountChange, type AccountErrors } from "@/lib/validate-admin";

type AccountFormProps = {
  account: Account;
  departments: SavedDepartment[];
  /** An admin with an end date cannot add other admins. */
  canAddAdmins: boolean;
  locale: Locale;
  dictionary: Dictionary;
};

/** Changes the role, the department and the dates of an admin. */
export function AccountForm({
  account,
  departments,
  canAddAdmins,
  locale,
  dictionary,
}: AccountFormProps) {
  const { common, people } = dictionary;
  const labels = people.edit;
  const close = useClosePopup();
  const [role, setRole] = useState<Role>(account.role);
  const name = account.name[locale];
  // An archived department is not in the list of open ones.
  const choices = departments.some(({ id }) => id === account.departmentId)
    ? departments
    : [{ id: account.departmentId, ...account.department }, ...departments];

  const { errors, saveFailed, isSaving, handleSubmit } =
    useSaveForm<AccountErrors>({
      fields: ["role", "departmentId", "adminFrom", "adminUntil"],
      validate: (form) => validateAccountChange(form).errors,
      save: (form) => changeAccount(account.employeeId, form),
      onSaved: () => {
        setNotice(fillText(labels.saved, { name }));
        close();
      },
    });

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <SelectField
        name="role"
        defaultValue={undefined}
        value={role}
        onChange={(event) => setRole(event.target.value as Role)}
        label={labels.role}
        placeholder={labels.role}
        options={roles
          .filter((item) => canAddAdmins || item !== "admin")
          .map((item) => ({ value: item, label: dictionary.roles[item] }))}
        hint={role === "manager" ? labels.managerHint : labels.supervisorCount}
      />
      <SelectField
        name="departmentId"
        defaultValue={String(account.departmentId)}
        label={labels.department}
        placeholder={labels.department}
        options={choices.map((item) => ({
          value: String(item.id),
          label: item[locale],
        }))}
      />
      {role === "admin" && (
        <AdminDateFields
          labels={people.dates}
          optional={common.optional}
          errors={errors}
          from={account.adminFrom}
          until={account.adminUntil}
        />
      )}
      {saveFailed && <FormAlert message={common.failed} />}
      <FormButtons
        isSaving={isSaving}
        label={common.save}
        savingLabel={common.saving}
        cancelLabel={common.cancel}
      />
    </form>
  );
}
