"use client";

import { startMaintenance, suspendManager } from "@/app/admin-actions";
import { FormAlert } from "@/components/form-alert";
import { controlStyles, FormField } from "@/components/form-field";
import { useClosePopup } from "@/components/popup";
import { NoteField } from "@/components/note-field";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/text-field";
import type { Dictionary } from "@/dictionaries/en";
import { dangerButton } from "@/lib/button-styles";
import { setNotice } from "@/lib/notice";
import { useSaveForm } from "@/lib/use-save-form";
import {
  validateDuration,
  validateSuspension,
  type DurationErrors,
} from "@/lib/validate-admin";

type DurationFormProps = {
  kind: "maintenance" | "suspension";
  dictionary: Dictionary;
  /** The confirmation, when the form is in a popup. */
  notice?: string;
};

/** Hours or days, which are mandatory. A suspension needs a reason too. */
export function DurationForm({ kind, dictionary, notice }: DurationFormProps) {
  const { common, system } = dictionary;
  const close = useClosePopup();
  const isSuspension = kind === "suspension";
  const { errors, saveFailed, isSaving, handleSubmit } =
    useSaveForm<DurationErrors>({
      fields: ["amount", "reason"],
      validate: (form) =>
        (isSuspension ? validateSuspension(form) : validateDuration(form))
          .errors,
      save: isSuspension ? suspendManager : startMaintenance,
      // On the System page the card then shows until when it lasts.
      onSaved: () => {
        if (notice) setNotice(notice);
        close();
      },
    });

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid grid-cols-2 items-start gap-4">
        <TextField
          name="amount"
          id={`${kind}-amount`}
          inputMode="numeric"
          autoComplete="off"
          label={system.duration}
          error={errors.amount && system.durationError}
        />
        <FormField id={`${kind}-unit`} label={system.unit}>
          <select id={`${kind}-unit`} name="unit" className={controlStyles}>
            <option value="hours">{system.hours}</option>
            <option value="days">{system.days}</option>
          </select>
        </FormField>
      </div>
      {isSuspension && (
        <NoteField
          name="reason"
          label={system.suspension.reason}
          hint={system.suspension.reasonHint}
          error={errors.reason && system.suspension.reasonError}
        />
      )}
      {saveFailed && <FormAlert message={common.failed} />}
      <SubmitButton
        isSaving={isSaving}
        label={system[kind].start}
        savingLabel={common.saving}
        className={dangerButton}
      />
    </form>
  );
}
