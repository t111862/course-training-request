"use client";

import { signUp } from "@/app/account-actions";
import { FormAlert } from "@/components/form-alert";
import { NewAccountFields } from "@/components/new-account-fields";
import { SubmitButton } from "@/components/submit-button";
import type { Department } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import { openPage } from "@/lib/open-page";
import { useSaveForm } from "@/lib/use-save-form";
import { signUpFields, validateSignUp } from "@/lib/validate-account";

type SignUpFormProps = {
  locale: Locale;
  labels: Dictionary["signUp"];
  account: Dictionary["account"];
  departments: Department[];
};

export function SignUpForm({
  locale,
  labels,
  account,
  departments,
}: SignUpFormProps) {
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm({
    fields: signUpFields,
    validate: (form) => validateSignUp(form).errors,
    save: signUp,
    onSaved: () => openPage(`/${locale}`),
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="mt-8 grid gap-5 rounded-xl border border-line bg-surface p-4 sm:p-6"
    >
      <NewAccountFields
        locale={locale}
        labels={account}
        errors={errors}
        departments={departments}
      />
      {errors.unconfirmed && <FormAlert message={account.errors.unconfirmed} />}
      {saveFailed && <FormAlert message={labels.failed} />}
      <SubmitButton
        isSaving={isSaving}
        label={labels.submit}
        savingLabel={labels.submitting}
      />
    </form>
  );
}
