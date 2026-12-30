"use client";

import { useRef, useState, useTransition } from "react";
import { FormAlert } from "@/components/form-alert";
import { Modal } from "@/components/modal";
import type { Dictionary } from "@/dictionaries/en";
import { dangerButton, secondaryButton } from "@/lib/button-styles";
import type { ActionResult } from "@/lib/save-result";

type DeleteButtonProps = {
  /** The name of what is deleted. */
  subject: string;
  labels: Dictionary["remove"];
  intro: string;
  inUse?: string;
  closeLabel: string;
  remove: () => Promise<ActionResult>;
};

/** The Delete button and its popup, which asks first. */
export function DeleteButton({
  subject,
  labels,
  intro,
  inUse = labels.failed,
  closeLabel,
  remove,
}: DeleteButtonProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  function confirm() {
    if (isDeleting) return;
    setError(null);
    startDeleting(async () => {
      // The server may not be reached.
      const result = await remove().catch(() => "failed" as const);
      if (result === "done") dialog.current?.close();
      else setError(result === "in-use" ? inUse : labels.failed);
    });
  }

  function open() {
    setError(null);
    setIsOpen(true);
  }

  return (
    <>
      <button
        type="button"
        aria-label={`${labels.open}: ${subject}`}
        onClick={open}
        className={`${dangerButton} max-sm:flex-1`}
      >
        {labels.open}
      </button>
      {isOpen && (
        <Modal
          ref={dialog}
          title={labels.title.replace("{name}", subject)}
          intro={intro}
          closeLabel={closeLabel}
          onClose={() => setIsOpen(false)}
        >
          <div className="grid gap-5">
            {error && <FormAlert message={error} />}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                aria-disabled={isDeleting}
                onClick={confirm}
                className={`${dangerButton} aria-disabled:cursor-wait aria-disabled:opacity-70`}
              >
                {isDeleting ? labels.submitting : labels.open}
              </button>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className={secondaryButton}
              >
                {labels.cancel}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
