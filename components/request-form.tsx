"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
} from "react";
import { createRequest, type CreateRequestResult } from "@/app/actions";
import { DayInfoCard } from "@/components/day-info-card";
import { PriceField } from "@/components/price-field";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { sampleEmployees } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton, secondaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import { setSavedRequest } from "@/lib/saved-request";
import {
  getToday,
  maxCourseLength,
  requestFields,
  validateRequest,
  type RequestErrors,
  type RequestFieldName,
} from "@/lib/validate-request";

const subscribeToNothing = () => () => {};

type RequestFormProps = {
  locale: Locale;
  labels: Dictionary["form"];
  currencyNames: Dictionary["currencies"];
};

export function RequestForm({
  locale,
  labels,
  currencyNames,
}: RequestFormProps) {
  const router = useRouter();
  const [errors, setErrors] = useState<RequestErrors>({});
  const [startsOn, setStartsOn] = useState("");
  const [saveFailed, setSaveFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();

  // Only known in the browser: the page is built ahead of time, on another day.
  const earliestStart = useSyncExternalStore(
    subscribeToNothing,
    getToday,
    () => undefined,
  );

  const errorFor = (name: RequestFieldName) =>
    errors[name] ? labels.errors[name] : undefined;

  function showErrors(form: HTMLFormElement, found: RequestErrors) {
    setErrors(found);
    const firstInvalid = requestFields.find((name) => found[name]);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const { errors: found, request } = validateRequest(data, getToday());

    showErrors(form, found);
    setSaveFailed(false);
    if (!request) return;

    startSaving(async () => {
      let result: CreateRequestResult;
      try {
        result = await createRequest(data);
      } catch {
        // The server could not be reached.
        result = { status: "failed" };
      }

      if (result.status === "failed") {
        setSaveFailed(true);
      } else if (result.status === "invalid") {
        showErrors(form, result.errors);
      } else {
        setSavedRequest(result.request);
        form.reset();
        setStartsOn("");
        router.push(`/${locale}`);
      }
    });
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
          min={earliestStart}
          label={labels.startsOn}
          error={errorFor("startsOn")}
          onChange={(event) => {
            const { value } = event.target;
            // Past dates cannot be requested. This also skips half-typed years.
            setStartsOn(value >= getToday() ? value : "");
          }}
        />
        {startsOn && (
          <DayInfoCard
            date={startsOn}
            locale={locale}
            labels={labels.dayInfo}
          />
        )}
      </div>
      <TextField
        name="days"
        inputMode="numeric"
        autoComplete="off"
        label={labels.days}
        error={errorFor("days")}
      />
      <PriceField
        label={labels.cost}
        currencyLabel={labels.currency}
        currencyNames={currencyNames}
        hint={labels.costHint}
        error={errorFor("cost")}
      />

      {saveFailed && (
        <p role="alert" className="text-rejected sm:col-span-2">
          {labels.saveFailed}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
        <button
          type="submit"
          aria-disabled={isSaving}
          className={`${primaryButton} aria-disabled:cursor-wait aria-disabled:opacity-70`}
        >
          {isSaving ? labels.submitting : labels.submit}
        </button>
        <Link href={`/${locale}`} className={secondaryButton}>
          {labels.cancel}
        </Link>
      </div>
    </form>
  );
}
