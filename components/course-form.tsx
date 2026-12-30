"use client";

import { useState } from "react";
import { submitCourse } from "@/app/actions";
import { FormAlert } from "@/components/form-alert";
import { FormSuccess } from "@/components/form-success";
import { PriceField } from "@/components/price-field";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/text-field";
import type { Course } from "@/data/courses";
import type { Dictionary } from "@/dictionaries/en";
import { secondaryButton } from "@/lib/button-styles";
import { useSaveForm } from "@/lib/use-save-form";
import { courseFields, validateCourse } from "@/lib/validate-course";
import { getToday, maxCourseLength } from "@/lib/validate-request";

export type CourseEditorRole = "supervisor" | "manager";

type CourseFormProps = {
  labels: Dictionary["courseForm"];
  /** The date, days and price are asked as in a course request. */
  requestLabels: Dictionary["form"];
  currencyNames: Dictionary["currencies"];
  role: CourseEditorRole;
  /** Set when a saved course is edited. */
  course?: Course;
  closeLabel: string;
  onClose: () => void;
};

/** Adds or edits a course. A supervisor's course is sent to a manager first. */
export function CourseForm({
  labels,
  requestLabels,
  currencyNames,
  role,
  course,
  closeLabel,
  onClose,
}: CourseFormProps) {
  const [isSaved, setIsSaved] = useState(false);
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm({
    fields: courseFields,
    validate: (form) => validateCourse(form, getToday()).errors,
    save: (form) => submitCourse(course?.id ?? null, form),
    onSaved: () => setIsSaved(true),
  });
  const text = labels[role];

  if (isSaved) {
    return (
      <div className="grid gap-5">
        <FormSuccess>{text.saved}</FormSuccess>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className={`${secondaryButton} sm:justify-self-start`}
        >
          {closeLabel}
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-5 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <TextField
          name="titleEn"
          lang="en"
          dir="ltr"
          maxLength={maxCourseLength}
          autoComplete="off"
          defaultValue={course?.title.en}
          label={labels.titleEn}
          error={errors.titleEn && labels.errors.titleEn}
        />
      </div>
      <div className="sm:col-span-2">
        <TextField
          name="titleAr"
          lang="ar"
          dir="rtl"
          maxLength={maxCourseLength}
          autoComplete="off"
          defaultValue={course?.title.ar}
          label={labels.titleAr}
          error={errors.titleAr && labels.errors.titleAr}
        />
      </div>
      <div className="sm:col-span-2">
        {/* The popup only opens in the browser, so today is the user's own day. */}
        <TextField
          name="startsOn"
          type="date"
          min={getToday()}
          defaultValue={course?.startsOn}
          label={requestLabels.startsOn}
          error={errors.startsOn && requestLabels.errors.startsOn}
        />
      </div>
      <TextField
        name="days"
        inputMode="numeric"
        autoComplete="off"
        defaultValue={course?.days}
        label={requestLabels.days}
        error={errors.days && requestLabels.errors.days}
      />
      <PriceField
        label={requestLabels.cost}
        currencyLabel={requestLabels.currency}
        currencyNames={currencyNames}
        hint={requestLabels.costHint}
        error={errors.cost && requestLabels.errors.cost}
        defaultCost={course?.cost}
        defaultCurrency={course?.currency}
      />

      {errors.waiting && <FormAlert message={labels.errors.waiting} />}
      {saveFailed && <FormAlert message={labels.saveFailed} />}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
        <SubmitButton
          isSaving={isSaving}
          label={text.submit}
          savingLabel={labels.submitting}
        />
        <button type="button" onClick={onClose} className={secondaryButton}>
          {requestLabels.cancel}
        </button>
      </div>
    </form>
  );
}
