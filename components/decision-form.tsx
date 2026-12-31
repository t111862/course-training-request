"use client";

import { decideRequest } from "@/app/actions";
import { AudienceFields } from "@/components/audience-fields";
import { FormAlert } from "@/components/form-alert";
import { FormButtons } from "@/components/form-buttons";
import { NoteField } from "@/components/note-field";
import { useClosePopup } from "@/components/popup";
import type { SavedDepartment } from "@/data/employees";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { dangerButton, primaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import { setNotice } from "@/lib/notice";
import { useSaveForm } from "@/lib/use-save-form";
import {
  courseFields,
  validateAudience,
  type CourseErrors,
} from "@/lib/validate-course";

type DecisionFormProps = {
  request: Pick<TrainingRequest, "number" | "isSuggestion">;
  step: "supervisor" | "manager";
  approve: boolean;
  departments: SavedDepartment[];
  locale: Locale;
  dictionary: Dictionary;
};

/** A note with the decision, and who gets the course when a suggestion is approved. */
export function DecisionForm({
  request,
  step,
  approve,
  departments,
  locale,
  dictionary,
}: DecisionFormProps) {
  const { common, courseForm, courses } = dictionary;
  const labels = dictionary.requests.decide;
  const close = useClosePopup();
  const needsAudience = approve && step === "manager" && request.isSuggestion;

  const { errors, saveFailed, isSaving, handleSubmit } =
    useSaveForm<CourseErrors>({
      fields: courseFields,
      validate: (form) => (needsAudience ? validateAudience(form).errors : {}),
      save: (form) =>
        decideRequest(request.number, approve, needsAudience, form),
      onSaved: () => {
        setNotice(approve ? labels.saved[step] : labels.saved.reject);
        close();
      },
    });

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      {needsAudience && (
        <AudienceFields
          departments={departments}
          errors={errors}
          locale={locale}
          labels={courseForm}
          names={courses.audience}
        />
      )}
      <NoteField
        label={labels.note}
        optional={common.optional}
        hint={labels.noteHint[step]}
        error={errors.note && courseForm.errors.note}
      />
      {saveFailed && <FormAlert message={common.failed} />}
      <FormButtons
        isSaving={isSaving}
        label={approve ? labels.approve[step] : labels.reject}
        savingLabel={common.saving}
        cancelLabel={common.cancel}
        className={approve ? primaryButton : dangerButton}
      />
    </form>
  );
}
