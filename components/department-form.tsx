"use client";

import { useState, useTransition, type FormEvent } from "react";
import { submitDepartment, type SaveDepartmentResult } from "@/app/actions";
import { FormAlert } from "@/components/form-alert";
import { FormSuccess } from "@/components/form-success";
import { TextField } from "@/components/text-field";
import type { Department, SavedDepartment } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import {
  departmentFields,
  maxDepartmentLength,
  validateDepartment,
  type DepartmentErrors,
} from "@/lib/validate-department";

type DepartmentFormProps = {
  locale: Locale;
  labels: Dictionary["departmentForm"];
  /** Set when a saved department is edited. */
  department?: SavedDepartment;
};

export function DepartmentForm({
  locale,
  labels,
  department: edited,
}: DepartmentFormProps) {
  const [errors, setErrors] = useState<DepartmentErrors>({});
  const [saved, setSaved] = useState<Department | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function showErrors(form: HTMLFormElement, found: DepartmentErrors) {
    setErrors(found);
    const firstInvalid = departmentFields.find((name) => found[name]);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const { errors: found, department } = validateDepartment(data);

    showErrors(form, found);
    setSaveFailed(false);
    setSaved(null);
    if (!department) return;

    startSaving(async () => {
      let result: SaveDepartmentResult;
      try {
        result = await submitDepartment(edited?.id ?? null, data);
      } catch {
        // The server could not be reached.
        result = { status: "failed" };
      }

      if (result.status === "failed") {
        setSaveFailed(true);
      } else if (result.status === "invalid") {
        showErrors(form, result.errors);
      } else {
        setSaved(result.department);
        // An edited name stays in the form.
        if (!edited) form.reset();
      }
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <TextField
        name="nameEn"
        defaultValue={edited?.en}
        lang="en"
        dir="ltr"
        maxLength={maxDepartmentLength}
        autoComplete="off"
        label={labels.nameEn}
        error={errors.nameEn && labels.errors.nameEn}
      />
      <TextField
        name="nameAr"
        defaultValue={edited?.ar}
        lang="ar"
        dir="rtl"
        maxLength={maxDepartmentLength}
        autoComplete="off"
        label={labels.nameAr}
        error={errors.nameAr && labels.errors.nameAr}
      />

      {errors.taken && <FormAlert message={labels.errors.taken} />}
      {saveFailed && <FormAlert message={labels.saveFailed} />}
      {saved && (
        <FormSuccess>
          {edited ? labels.edit.saved : labels.saved}{" "}
          <bdi>{saved[locale]}</bdi>
        </FormSuccess>
      )}

      <button
        type="submit"
        aria-disabled={isSaving}
        className={`${primaryButton} aria-disabled:cursor-wait aria-disabled:opacity-70 sm:justify-self-start`}
      >
        {isSaving ? labels.submitting : labels.submit}
      </button>
    </form>
  );
}
