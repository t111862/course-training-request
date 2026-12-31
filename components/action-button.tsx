"use client";

import { useState, useTransition } from "react";
import { FormAlert } from "@/components/form-alert";
import { secondaryButton } from "@/lib/button-styles";
import type { ActionResult } from "@/lib/save-result";

type ActionButtonProps = {
  label: string;
  savingLabel: string;
  failed: string;
  run: () => Promise<ActionResult>;
};

/** Changes something with one click, without a question first. */
export function ActionButton({
  label,
  savingLabel,
  failed,
  run,
}: ActionButtonProps) {
  const [hasFailed, setHasFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function handleClick() {
    if (isSaving) return;
    setHasFailed(false);
    startSaving(async () => {
      const result = await run().catch(() => "failed" as const);
      setHasFailed(result === "failed");
    });
  }

  return (
    <div className="grid gap-3 sm:justify-items-start">
      {hasFailed && <FormAlert message={failed} />}
      <button
        type="button"
        aria-disabled={isSaving}
        onClick={handleClick}
        className={`${secondaryButton} aria-disabled:cursor-wait aria-disabled:opacity-70`}
      >
        {isSaving ? savingLabel : label}
      </button>
    </div>
  );
}
