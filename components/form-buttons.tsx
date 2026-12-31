"use client";

import { useClosePopup } from "@/components/popup";
import { SubmitButton } from "@/components/submit-button";
import { secondaryButton } from "@/lib/button-styles";

type FormButtonsProps = {
  isSaving: boolean;
  label: string;
  savingLabel: string;
  cancelLabel: string;
  className?: string;
};

/** Save and Cancel at the end of a form in a popup. */
export function FormButtons({ cancelLabel, ...submit }: FormButtonsProps) {
  const close = useClosePopup();
  return (
    <div className="flex flex-col gap-3 sm:col-span-full sm:flex-row">
      <SubmitButton {...submit} />
      <button type="button" onClick={close} className={secondaryButton}>
        {cancelLabel}
      </button>
    </div>
  );
}
