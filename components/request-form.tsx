"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { sampleEmployees } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton, secondaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import { addRequest } from "@/lib/request-store";
import {
  getToday,
  maxCourseLength,
  requestFields,
  validateRequest,
  type RequestErrors,
  type RequestFieldName,
} from "@/lib/validate-request";

type RequestFormProps = { locale: Locale; labels: Dictionary["form"] };

export function RequestForm({ locale, labels }: RequestFormProps) {
  const router = useRouter();
  const [errors, setErrors] = useState<RequestErrors>({});
  const [saveFailed, setSaveFailed] = useState(false);

  const errorFor = (name: RequestFieldName) =>
    errors[name] ? labels.errors[name] : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const today = getToday();
    const result = validateRequest(new FormData(form), today);

    setErrors(result.errors);
    setSaveFailed(false);

    if (!result.request) {
      const firstInvalid = requestFields.find((name) => result.errors[name]);
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    try {
      addRequest(result.request, today);
    } catch {
      setSaveFailed(true);
      return;
    }
    form.reset();
    router.push(`/${locale}`);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-8 grid max-w-2xl gap-5 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 sm:p-6"
    >
      <div className="sm:col-span-2">
        <SelectField
          name="employee"
          label={labels.employee}
          placeholder={labels.employeePlaceholder}
          options={sampleEmployees.map((item) => ({
            value: String(item.number),
            label: `${item.name[locale]} – ${item.department[locale]}`,
          }))}
          error={errorFor("employee")}
        />
      </div>
      <div className="sm:col-span-2">
        <TextField
          name="course"
          label={labels.course}
          maxLength={maxCourseLength}
          autoComplete="off"
          dir="auto"
          error={errorFor("course")}
        />
      </div>
      <div className="sm:col-span-2">
        <TextField
          name="startsOn"
          type="date"
          label={labels.startsOn}
          error={errorFor("startsOn")}
        />
      </div>
      <TextField
        name="days"
        inputMode="numeric"
        autoComplete="off"
        label={labels.days}
        error={errorFor("days")}
      />
      <TextField
        name="cost"
        inputMode="decimal"
        autoComplete="off"
        label={labels.cost}
        hint={labels.costHint}
        error={errorFor("cost")}
      />

      {saveFailed && (
        <p role="alert" className="text-rejected sm:col-span-2">
          {labels.saveFailed}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
        <button type="submit" className={primaryButton}>
          {labels.submit}
        </button>
        <Link href={`/${locale}`} className={secondaryButton}>
          {labels.cancel}
        </Link>
      </div>
    </form>
  );
}
