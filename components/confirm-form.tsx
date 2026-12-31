"use client";

import { useState, useTransition } from "react";
import { FormAlert } from "@/components/form-alert";
import { useClosePopup } from "@/components/popup";
import { primaryButton, secondaryButton } from "@/lib/button-styles";
import { setNotice } from "@/lib/notice";

type ConfirmFormProps = {
  label: string;
  savingLabel: string;
  cancelLabel: string;
  failed: string;
  className?: string;
  run: () => Promise<string>;
  /** The confirmation for each result that means it worked. */
  notices: Record<string, string>;
  /** Explains the other results. Without one, `failed` shows. */
  errors?: Record<string, string>;
};

/** Asks before something is changed with one click. */
export function ConfirmForm({
  label,
  savingLabel,
  cancelLabel,
  failed,
  className = primaryButton,
  run,
  notices,
  errors = {},
}: ConfirmFormProps) {
  const close = useClosePopup();
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  function confirm() {
    if (isSaving) return;
    setError(null);
    startSaving(async () => {
      // The server may not be reached.
      const result = await run().catch(() => "failed");
      if (result in notices) {
        setNotice(notices[result]);
        close();
      } else {
        setError(errors[result] ?? failed);
      }
    });
  }

  return (
    <div className="grid gap-5">
      {error && <FormAlert message={error} />}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          aria-disabled={isSaving}
          onClick={confirm}
          className={`${className} aria-disabled:cursor-wait aria-disabled:opacity-70`}
        >
          {isSaving ? savingLabel : label}
        </button>
        <button type="button" onClick={close} className={secondaryButton}>
          {cancelLabel}
        </button>
      </div>
    </div>
  );
}
