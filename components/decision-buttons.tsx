"use client";

import { useState, useTransition } from "react";
import type { Dictionary } from "@/dictionaries/en";
import { dangerButton, primaryButton } from "@/lib/button-styles";
import type { ActionResult } from "@/lib/save-result";

type DecisionButtonsProps = {
  /** Tells screen readers what the buttons are about. */
  subject: string;
  labels: Dictionary["decision"];
  decide: (approve: boolean) => Promise<ActionResult>;
};

/** Approve and Reject. The list reloads after the decision. */
export function DecisionButtons({
  subject,
  labels,
  decide,
}: DecisionButtonsProps) {
  const [isSaving, startSaving] = useTransition();
  const [hasFailed, setHasFailed] = useState(false);

  function choose(approve: boolean) {
    if (isSaving) return;
    setHasFailed(false);
    startSaving(async () => {
      // The server may not be reached.
      const result = await decide(approve).catch(() => "failed" as const);
      if (result !== "done") setHasFailed(true);
    });
  }

  const choices = [
    { label: labels.approve, approve: true, style: primaryButton },
    { label: labels.reject, approve: false, style: dangerButton },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3">
      {choices.map(({ label, approve, style }) => (
        <button
          key={label}
          type="button"
          aria-label={`${label}: ${subject}`}
          aria-disabled={isSaving}
          onClick={() => choose(approve)}
          className={`${style} aria-disabled:cursor-wait aria-disabled:opacity-70 max-sm:flex-1`}
        >
          {label}
        </button>
      ))}
      {hasFailed && (
        <p role="alert" className="text-sm text-rejected">
          {labels.failed}
        </p>
      )}
    </div>
  );
}
