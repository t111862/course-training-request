"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { sendPasskey, signOut } from "@/app/account-actions";
import { FormAlert } from "@/components/form-alert";
import { Modal } from "@/components/modal";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/text-field";
import type { Dictionary } from "@/dictionaries/en";
import { secondaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import { openPage } from "@/lib/open-page";

type PasskeyFormProps = { locale: Locale; labels: Dictionary["passkey"] };

/** Opens after a correct password. Nothing can be read before the passkey is accepted. */
export function PasskeyForm({ locale, labels }: PasskeyFormProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<"wrong" | "failed" | null>(null);
  const [isSaving, startSaving] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!data.get("passkey")) return;
    setError(null);
    startSaving(async () => {
      const result = await sendPasskey(data).catch(() => "failed" as const);
      if (result === "ok") openPage(`/${locale}`);
      else if (result === "locked") openPage(`/${locale}/sign-in?ended=locked`);
      else if (result === "signed-out") openPage(`/${locale}/sign-in`);
      else {
        setError(result);
        form.reset();
        form.querySelector("input")?.focus();
      }
    });
  }

  async function cancel() {
    await signOut().catch(() => undefined);
    openPage(`/${locale}/sign-in`);
  }

  return (
    <Modal ref={dialog} title={labels.title} intro={labels.intro}>
      <form
        method="post"
        noValidate
        onSubmit={handleSubmit}
        className="grid gap-5"
      >
        <TextField
          name="passkey"
          type="password"
          dir="ltr"
          autoFocus
          autoComplete="one-time-code"
          label={labels.label}
          error={error === "wrong" ? labels.wrong : undefined}
        />
        {error === "failed" && <FormAlert message={labels.failed} />}
        <div className="flex flex-col gap-3 sm:flex-row">
          <SubmitButton
            isSaving={isSaving}
            label={labels.submit}
            savingLabel={labels.submitting}
          />
          <button type="button" onClick={cancel} className={secondaryButton}>
            {labels.cancel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
