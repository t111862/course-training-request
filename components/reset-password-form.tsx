"use client";

import { resetPassword } from "@/app/admin-actions";
import { FormAlert } from "@/components/form-alert";
import { FormButtons } from "@/components/form-buttons";
import { useClosePopup } from "@/components/popup";
import { TextField } from "@/components/text-field";
import type { Dictionary } from "@/dictionaries/en";
import { fillText } from "@/lib/fill-text";
import { setNotice } from "@/lib/notice";
import { useSaveForm } from "@/lib/use-save-form";
import { isStrongEnough, readPassword } from "@/lib/validate-account";

type ResetPasswordFormProps = {
  employeeId: number;
  name: string;
  dictionary: Dictionary;
};

export function ResetPasswordForm({
  employeeId,
  name,
  dictionary,
}: ResetPasswordFormProps) {
  const { account, common, people } = dictionary;
  const labels = people.password;
  const close = useClosePopup();
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm<{
    password?: true;
  }>({
    fields: ["password"],
    validate: (form) =>
      isStrongEnough(readPassword(form)) ? {} : { password: true },
    save: (form) => resetPassword(employeeId, form),
    onSaved: () => {
      setNotice(fillText(labels.saved, { name }));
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
      <TextField
        name="password"
        type="password"
        dir="ltr"
        autoComplete="new-password"
        label={labels.label}
        hint={account.passwordHint}
        error={errors.password && account.errors.newPassword}
      />
      {saveFailed && <FormAlert message={common.failed} />}
      <FormButtons
        isSaving={isSaving}
        label={labels.submit}
        savingLabel={common.saving}
        cancelLabel={common.cancel}
      />
    </form>
  );
}
