"use client";

import { useState } from "react";
import { signIn } from "@/app/account-actions";
import { FormAlert } from "@/components/form-alert";
import { PasskeyForm } from "@/components/passkey-form";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/text-field";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import { useSaveForm } from "@/lib/use-save-form";
import { signInFields, validateSignIn } from "@/lib/validate-account";

type SignInFormProps = {
  locale: Locale;
  labels: Dictionary["signIn"];
  account: Dictionary["account"];
  passkey: Dictionary["passkey"];
};

export function SignInForm({
  locale,
  labels,
  account,
  passkey,
}: SignInFormProps) {
  const [needsPasskey, setNeedsPasskey] = useState(false);
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm({
    fields: signInFields,
    validate: (form) => validateSignIn(form).errors,
    save: signIn,
    onSaved: () => setNeedsPasskey(true),
  });

  // `post` keeps the password out of the address if the script has not loaded yet.
  return (
    <>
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
    {needsPasskey && <PasskeyForm locale={locale} labels={passkey} />}
    </>
  );
}
