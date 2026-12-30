"use client";

import { signIn } from "@/app/account-actions";
import { FormAlert } from "@/components/form-alert";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/text-field";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import { openPage } from "@/lib/open-page";
import { useSaveForm } from "@/lib/use-save-form";
import { signInFields, validateSignIn } from "@/lib/validate-account";

type SignInFormProps = {
  locale: Locale;
  labels: Dictionary["signIn"];
  account: Dictionary["account"];
};

export function SignInForm({ locale, labels, account }: SignInFormProps) {
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm({
    fields: signInFields,
    validate: (form) => validateSignIn(form).errors,
    save: signIn,
    onSaved: () => openPage(`/${locale}`),
  });

  // `post` keeps the password out of the address if the script has not loaded yet.
  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="mt-8 grid gap-5 rounded-xl border border-line bg-surface p-4 sm:p-6"
    >
      <TextField
        name="email"
        type="email"
        dir="ltr"
        autoComplete="email"
        label={account.email}
        error={errors.email && account.errors.email}
      />
      <TextField
        name="password"
        type="password"
        dir="ltr"
        autoComplete="current-password"
        label={account.password}
        error={errors.password && account.errors.password}
      />
      {errors.wrong && <FormAlert message={account.errors.wrong} />}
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
