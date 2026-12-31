"use client";

import { useState } from "react";
import { publishCourse, suggestCourse } from "@/app/actions";
import { AttachmentField } from "@/components/attachment-field";
import { AudienceFields } from "@/components/audience-fields";
import { CourseCalendar } from "@/components/course-calendar";
import { DayInfoCard } from "@/components/day-info-card";
import { FormAlert } from "@/components/form-alert";
import { FormButtons } from "@/components/form-buttons";
import { NoteField } from "@/components/note-field";
import { useClosePopup } from "@/components/popup";
import { TextField } from "@/components/text-field";
import type { AttachmentType } from "@/data/attachments";
import type { Course } from "@/data/courses";
import type { SavedDepartment } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import { addDays, getEndDate, getToday, isDate, isWeekend } from "@/lib/dates";
import { formatCount, formatPeriod, formatWeekday } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { setNotice } from "@/lib/notice";
import { parseNumber } from "@/lib/parse-number";
import { useSaveForm } from "@/lib/use-save-form";
import type { FileError } from "@/lib/validate-attachments";
import {
  courseFields,
  maxCourseLength,
  maxDays,
  maxLinkLength,
  validateAudience,
  validateCourse,
} from "@/lib/validate-course";

type CourseFormProps = {
  locale: Locale;
  dictionary: Dictionary;
} & (
  | {
      /** Employees and supervisors: the course waits for approval. */
      kind: "suggest";
      noteHint: string;
      attachmentTypes: AttachmentType[];
    }
  | {
      /** The manager and the admins: the course is published at once. */
      kind: "publish";
      departments: SavedDepartment[];
      /** Set when a saved course is edited. */
      course?: Course;
    }
);

export function CourseForm({ locale, dictionary, ...props }: CourseFormProps) {
  const { attachments, common, courseForm: labels, courses } = dictionary;
  const close = useClosePopup();
  const edited = props.kind === "publish" ? props.course : undefined;
  const [startsOn, setStartsOn] = useState(edited?.startsOn ?? "");
  const [daysText, setDaysText] = useState(String(edited?.days ?? ""));
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<FileError>();

  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm({
    fields: courseFields,
    validate: (form) => ({
      ...validateCourse(form).errors,
      ...(props.kind === "publish" && validateAudience(form).errors),
    }),
    save: (form) => {
      if (props.kind === "publish")
        return publishCourse(edited?.id ?? null, locale, form);
      for (const file of files) form.append("files", file);
      return suggestCourse(form);
    },
    onSaved: () => {
      setNotice(labels[props.kind].saved);
      close();
    },
  });

  const days = parseNumber(daysText);
  const isComplete =
    isDate(startsOn) && Number.isInteger(days) && days >= 1 && days <= maxDays;

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-5 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <TextField
          name="name"
          dir="auto"
          maxLength={maxCourseLength}
          autoComplete="off"
          defaultValue={edited?.title[locale]}
          label={labels.name}
          error={errors.name && labels.errors.name}
        />
      </div>
      <TextField
        name="startsOn"
        type="date"
        min={getToday()}
        value={startsOn}
        onChange={(event) => setStartsOn(event.target.value)}
        label={labels.startsOn}
        error={errors.startsOn && labels.errors.startsOn}
      />
      <TextField
        name="days"
        inputMode="numeric"
        autoComplete="off"
        value={daysText}
        onChange={(event) => setDaysText(event.target.value)}
        label={labels.days}
        hint={labels.daysHint}
        error={errors.days && labels.errors.days}
      />
      <div className="grid gap-3 sm:col-span-2">
        <div role="status" className="rounded-lg bg-brand-soft px-4 py-3">
          <p className="text-sm text-muted">{labels.dates}</p>
          {isComplete ? (
            <CoursePeriod
              startsOn={startsOn}
              days={days}
              locale={locale}
              labels={labels}
            />
          ) : (
            <p className="text-sm">{labels.datesEmpty}</p>
          )}
        </div>
        <CourseCalendar
          startsOn={isDate(startsOn) ? startsOn : ""}
          days={isComplete ? days : 1}
          locale={locale}
          labels={labels.calendar}
          onChoose={setStartsOn}
        />
        {isDate(startsOn) && (
          <DayInfoCard
            date={startsOn}
            locale={locale}
            labels={labels.dayInfo}
          />
        )}
      </div>
      <div className="sm:col-span-2">
        <TextField
          name="link"
          type="url"
          dir="ltr"
          maxLength={maxLinkLength}
          autoComplete="off"
          defaultValue={edited?.link ?? undefined}
          label={labels.link}
          hint={labels.linkHint}
          error={errors.link && labels.errors.link}
        />
      </div>
      <div className="sm:col-span-2">
        <TextField
          name="cost"
          inputMode="decimal"
          autoComplete="off"
          defaultValue={edited?.cost ?? undefined}
          label={labels.cost}
          optional={common.optional}
          error={errors.cost && labels.errors.cost}
        />
      </div>

      {props.kind === "publish" ? (
        <AudienceFields
          departments={props.departments}
          errors={errors}
          locale={locale}
          labels={labels}
          names={courses.audience}
          defaults={edited}
        />
      ) : (
        <>
          <div className="sm:col-span-2">
            <NoteField
              label={labels.note}
              optional={common.optional}
              hint={props.noteHint}
              error={errors.note && labels.errors.note}
            />
          </div>
          {props.attachmentTypes.length > 0 && (
            <div className="sm:col-span-2">
              <AttachmentField
                files={files}
                types={props.attachmentTypes}
                error={fileError}
                locale={locale}
                labels={attachments}
                onChange={(changed, error) => {
                  setFiles(changed);
                  setFileError(error);
                }}
              />
            </div>
          )}
          {errors.files && <FormAlert message={courses.popup.fileError} />}
        </>
      )}

      {saveFailed && <FormAlert message={labels.failed} />}
      <FormButtons
        isSaving={isSaving}
        label={edited ? common.save : labels[props.kind].submit}
        savingLabel={common.saving}
        cancelLabel={common.cancel}
      />
    </form>
  );
}

type CoursePeriodProps = {
  startsOn: string;
  days: number;
  locale: Locale;
  labels: Dictionary["courseForm"];
};

/** The dates with their weekdays, and how many weekend days are inside. */
function CoursePeriod({ startsOn, days, locale, labels }: CoursePeriodProps) {
  const endsOn = getEndDate(startsOn, days);
  const weekendDays = Array.from({ length: days }, (_, index) =>
    addDays(startsOn, index),
  ).filter(isWeekend).length;

  return (
    <p className="font-medium text-brand">
      {formatPeriod(startsOn, endsOn, locale)}
      <span className="block text-sm font-normal text-ink">
        {formatWeekday(startsOn, locale)} – {formatWeekday(endsOn, locale)}
        {weekendDays > 0 &&
          ` · ${formatCount(weekendDays, labels.weekendDays, locale)}`}
      </span>
    </p>
  );
}
