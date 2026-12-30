"use client";

import { useRouter } from "next/navigation";
import {
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
} from "react";
import { createRequest, type CreateRequestResult } from "@/app/actions";
import { AttachmentField } from "@/components/attachment-field";
import { DayInfoCard } from "@/components/day-info-card";
import { EmployeeCard } from "@/components/employee-card";
import { FormAlert } from "@/components/form-alert";
import { PriceField } from "@/components/price-field";
import { TextField } from "@/components/text-field";
import type { AttachmentType } from "@/data/attachments";
import type { Course } from "@/data/courses";
import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton, secondaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import { setSavedRequest } from "@/lib/saved-request";
import type { FileError } from "@/lib/validate-attachments";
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
  attachmentLabels: Dictionary["attachments"];
  /** The file types that are turned on. Without any, no files can be added. */
  attachmentTypes: AttachmentType[];
  /** The signed-in user, who the request is for. */
  profile: Profile;
  /** Fills in the form when it is opened from the Available page. */
  course?: Course;
  onClose: () => void;
};

export function RequestForm({
  locale,
  labels,
  currencyNames,
  attachmentLabels,
  attachmentTypes,
  profile,
  course,
  onClose,
}: RequestFormProps) {
  const router = useRouter();
  const [errors, setErrors] = useState<RequestErrors>({});
  const [startsOn, setStartsOn] = useState(course?.startsOn ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<FileError>();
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
    for (const file of files) data.append("files", file);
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
        setFileError(result.fileError);
      } else {
        setSavedRequest(result.request);
        onClose();
        router.push(`/${locale}`);
      }
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-5 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <EmployeeCard
          employee={{
            id: profile.employeeId,
            name: profile.displayName,
            department: profile.department,
            photo: profile.photo,
          }}
          locale={locale}
          labels={labels.employeeCard}
        />
      </div>
      <div className="sm:col-span-2">
        <TextField
          name="course"
          label={labels.course}
          maxLength={maxCourseLength}
          autoComplete="off"
          dir="auto"
          defaultValue={course?.title[locale]}
          error={errorFor("course")}
        />
      </div>
      <div className="sm:col-span-2">
        <TextField
          name="startsOn"
          type="date"
          defaultValue={course?.startsOn}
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
        defaultValue={course?.days}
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
        defaultCost={course?.cost}
        defaultCurrency={course?.currency}
      />

      {attachmentTypes.length > 0 && (
        <div className="sm:col-span-2">
          <AttachmentField
            files={files}
            types={attachmentTypes}
            error={fileError}
            locale={locale}
            labels={attachmentLabels}
            onChange={(changed, error) => {
              setFiles(changed);
              setFileError(error);
            }}
          />
        </div>
      )}

      {saveFailed && <FormAlert message={labels.saveFailed} />}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
        <button
          type="submit"
          aria-disabled={isSaving}
          className={`${primaryButton} aria-disabled:cursor-wait aria-disabled:opacity-70`}
        >
          {isSaving ? labels.submitting : labels.submit}
        </button>
        <button type="button" onClick={onClose} className={secondaryButton}>
          {labels.cancel}
        </button>
      </div>
    </form>
  );
}
