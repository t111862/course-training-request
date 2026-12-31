"use client";

import { addAdmin, type NewAdminErrors } from "@/app/admin-actions";
import { AdminDateFields } from "@/components/admin-date-fields";
import { FormAlert } from "@/components/form-alert";
import { FormButtons } from "@/components/form-buttons";
import { NewAccountFields } from "@/components/new-account-fields";
import { useClosePopup } from "@/components/popup";
import type { Department } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import { setNotice } from "@/lib/notice";
import { useSaveForm } from "@/lib/use-save-form";
import { signUpFields, validateSignUp } from "@/lib/validate-account";
import { validateAdminDates } from "@/lib/validate-admin";

type NewAdminFormProps = {
  departments: Department[];
  locale: Locale;
  dictionary: Dictionary;
};

export function NewAdminForm({
  departments,
  locale,
  dictionary,
}: NewAdminFormProps) {
  const { account, common, people } = dictionary;
  const close = useClosePopup();
  const { errors, saveFailed, isSaving, handleSubmit } =
    useSaveForm<NewAdminErrors>({
      fields: [...signUpFields, "adminFrom", "adminUntil"],
      validate: (form) => ({
        ...validateSignUp(form).errors,
        ...validateAdminDates(form).errors,
      }),
      save: addAdmin,
      onSaved: () => {
        setNotice(people.newAdmin.saved);
        close();
      },
    });

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-5"
    >
      <NewAccountFields
        locale={locale}
        labels={account}
        errors={errors}
        departments={departments}
      />
      <AdminDateFields
        labels={people.dates}
        optional={common.optional}
        errors={errors}
      />
      {saveFailed && <FormAlert message={common.failed} />}
      <FormButtons
        isSaving={isSaving}
        label={people.newAdmin.submit}
        savingLabel={common.saving}
        cancelLabel={common.cancel}
      />
    </form>
  );
}
