"use client";

import { editProfileOf } from "@/app/admin-actions";
import { FormAlert } from "@/components/form-alert";
import { FormButtons } from "@/components/form-buttons";
import { useClosePopup } from "@/components/popup";
import {
  DepartmentAndExtensionFields,
  NameField,
} from "@/components/profile-fields";
import type { SavedDepartment } from "@/data/employees";
import type { Account } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { fillText } from "@/lib/fill-text";
import type { Locale } from "@/lib/i18n";
import { setNotice } from "@/lib/notice";
import { useSaveForm } from "@/lib/use-save-form";
import { profileFields, validateProfile } from "@/lib/validate-account";

type AccountProfileFormProps = {
  account: Account;
  departments: SavedDepartment[];
  locale: Locale;
  dictionary: Dictionary;
};

/** An admin edits the name, department and extension of someone else. */
export function AccountProfileForm({
  account,
  departments,
  locale,
  dictionary,
}: AccountProfileFormProps) {
  const { account: labels, common, people } = dictionary;
  const close = useClosePopup();
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm({
    fields: profileFields,
    validate: (form) => validateProfile(form).errors,
    save: (form) => editProfileOf(account.employeeId, form),
    onSaved: () => {
      setNotice(
        fillText(people.profile.saved, { name: account.name[locale] }),
      );
      close();
    },
  });

  // An archived department is not in the list of open ones.
  const choices = departments.some(({ id }) => id === account.departmentId)
    ? departments
    : [account.department, ...departments];
  const profile = {
    name: account.savedName,
    department: account.department,
    extension: account.extension ?? "",
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <NameField labels={labels} errors={errors} profile={profile} />
      <DepartmentAndExtensionFields
        locale={locale}
        labels={labels}
        errors={errors}
        departments={choices}
        profile={profile}
      />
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
