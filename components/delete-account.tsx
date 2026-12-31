"use client";

import { useRef, useState } from "react";
import {
  deleteAccount,
  type DeleteAccountErrors,
} from "@/app/account-actions";
import { FormAlert } from "@/components/form-alert";
import { Modal } from "@/components/modal";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/text-field";
import type { Dictionary } from "@/dictionaries/en";
import { dangerButton, secondaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import { openPage } from "@/lib/open-page";
import { useSaveForm } from "@/lib/use-save-form";
import { readPassword } from "@/lib/validate-account";

type DeleteAccountProps = {
  locale: Locale;
  labels: Dictionary["profile"]["remove"];
  passwordLabel: string;
  closeLabel: string;
};

/** The Delete button and its popup, which asks for the password first. */
export function DeleteAccount({ closeLabel, ...props }: DeleteAccountProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { labels } = props;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={dangerButton}
      >
        {labels.open}
      </button>
      {isOpen && (
        <Modal
          ref={dialog}
          title={labels.title}
          intro={labels.intro}
          closeLabel={closeLabel}
          onClose={() => setIsOpen(false)}
        >
          <DeleteAccountForm
            {...props}
            onClose={() => dialog.current?.close()}
          />
        </Modal>
      )}
    </>
  );
}

type DeleteAccountFormProps = Omit<DeleteAccountProps, "closeLabel"> & {
  onClose: () => void;
};

function DeleteAccountForm({
  locale,
  labels,
  passwordLabel,
  onClose,
}: DeleteAccountFormProps) {
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm<DeleteAccountErrors>({
    fields: ["password"],
    validate: (form) => (readPassword(form) ? {} : { password: true }),
    save: deleteAccount,
    onSaved: () => openPage(`/${locale}/sign-in`),
  });

  return (
    <form method="post" noValidate onSubmit={handleSubmit} className="grid gap-5">
      <TextField
        name="password"
        type="password"
        dir="ltr"
        autoComplete="current-password"
        label={passwordLabel}
        error={errors.password && labels.wrongPassword}
      />
      {errors.needed && <FormAlert message={labels.needed} />}
      {saveFailed && <FormAlert message={labels.failed} />}
      <div className="flex flex-col gap-3 sm:flex-row">
        <SubmitButton
          isSaving={isSaving}
          label={labels.submit}
          savingLabel={labels.submitting}
          className={dangerButton}
        />
        <button type="button" onClick={onClose} className={secondaryButton}>
          {labels.cancel}
        </button>
      </div>
    </form>
  );
}
