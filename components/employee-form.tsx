"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createEmployee, type CreateEmployeeResult } from "@/app/actions";
import { FormAlert } from "@/components/form-alert";
import { FormSuccess } from "@/components/form-success";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import type { Department, Employee } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import {
  employeeFields,
  maxNameLength,
  validateEmployee,
  type EmployeeErrors,
} from "@/lib/validate-employee";

type EmployeeFormProps = {
  locale: Locale;
  labels: Dictionary["employeeForm"];
  /** Only departments that are saved in the database. */
  departments: Department[];
};

export function EmployeeForm({
  locale,
  labels,
  departments,
}: EmployeeFormProps) {
  const [errors, setErrors] = useState<EmployeeErrors>({});
  const [saved, setSaved] = useState<Employee | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function showErrors(form: HTMLFormElement, found: EmployeeErrors) {
    setErrors(found);
    const firstInvalid = found.idTaken
      ? "id"
      : employeeFields.find((name) => found[name]);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const { errors: found, employee } = validateEmployee(data);

    showErrors(form, found);
    setSaveFailed(false);
    setSaved(null);
    if (!employee) return;

    startSaving(async () => {
      let result: CreateEmployeeResult;
      try {
        result = await createEmployee(data);
      } catch {
        // The server could not be reached.
        result = { status: "failed" };
      }

      if (result.status === "failed") {
        setSaveFailed(true);
      } else if (result.status === "invalid") {
        showErrors(form, result.errors);
      } else {
        setSaved(result.employee);
        form.reset();
      }
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <TextField
        name="id"
        inputMode="numeric"
        autoComplete="off"
        label={labels.id}
        hint={labels.idHint}
        error={
          errors.idTaken
            ? labels.errors.idTaken
            : errors.id && labels.errors.id
        }
      />
      <TextField
        name="name"
        maxLength={maxNameLength}
        autoComplete="off"
        dir="auto"
        label={labels.name}
        hint={labels.nameHint}
        error={errors.name && labels.errors.name}
      />
      <SelectField
        name="department"
        label={labels.department}
        placeholder={labels.departmentPlaceholder}
        options={departments.map((item) => ({
          value: item.en,
          label: item[locale],
        }))}
        hint={labels.departmentHint}
        error={errors.department && labels.errors.department}
      />

      {saveFailed && <FormAlert message={labels.saveFailed} />}
      {saved && (
        <FormSuccess>
          {labels.saved} <bdi>{saved.id}</bdi> – <bdi>{saved.name[locale]}</bdi>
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
