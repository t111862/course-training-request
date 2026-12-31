"use client";

import { useState } from "react";
import { requestCourses, type RequestCoursesErrors } from "@/app/actions";
import { AttachmentField } from "@/components/attachment-field";
import { CourseSummary } from "@/components/course-summary";
import { DateTile } from "@/components/date-tile";
import { FormAlert } from "@/components/form-alert";
import { FormButtons } from "@/components/form-buttons";
import { NoteField } from "@/components/note-field";
import { Popup, useClosePopup } from "@/components/popup";
import { StatusBadge } from "@/components/status-badge";
import type { AttachmentType } from "@/data/attachments";
import type { Course } from "@/data/courses";
import type { RequestStatus } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton, secondaryButton } from "@/lib/button-styles";
import { formatCount } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { setNotice } from "@/lib/notice";
import { useSaveForm } from "@/lib/use-save-form";
import type { FileError } from "@/lib/validate-attachments";

type SharedProps = {
  noteHint: string;
  attachmentTypes: AttachmentType[];
  locale: Locale;
  dictionary: Dictionary;
};

type CoursePickerProps = SharedProps & {
  courses: (Course & {
    /** Set when the user already has a request for it that is not declined. */
    status: RequestStatus | null;
    /** A course for the employees of one department, seen by a supervisor. */
    isEmployeesOnly: boolean;
    canSelect: boolean;
  })[];
};

/** The available courses with a tick box each. The chosen ones are requested together. */
export function CoursePicker({ courses, ...shared }: CoursePickerProps) {
  const { locale, dictionary } = shared;
  const { common, courses: labels, selected: selectedForms } = dictionary;
  const [ids, setIds] = useState<number[]>([]);

  const open = courses.filter(({ canSelect }) => canSelect);
  // A course that was just requested can no longer be chosen.
  const chosen = open.filter(({ id }) => ids.includes(id));
  const toggle = (id: number) =>
    setIds(ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);

  return (
    <div className="mt-8">
      {open.length > 1 && (
        <label className="mb-3 inline-flex min-h-11 cursor-pointer items-center gap-3 font-medium">
          <input
            type="checkbox"
            checked={chosen.length === open.length}
            onChange={(event) =>
              setIds(event.target.checked ? open.map(({ id }) => id) : [])
            }
            className="size-5 accent-brand"
          />
          {labels.selectAll}
        </label>
      )}
      <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
        {courses.map((course) => (
          <li key={course.id}>
            <label
              className={`grid grid-cols-[1.25rem_4rem_minmax(0,1fr)] items-center gap-4 p-4 sm:p-5 lg:grid-cols-[1.25rem_4rem_minmax(0,1fr)_auto] ${course.canSelect ? "cursor-pointer has-checked:bg-brand-soft" : ""}`}
            >
              <input
                type="checkbox"
                aria-label={`${labels.select}: ${course.title[locale]}`}
                disabled={!course.canSelect}
                checked={course.canSelect && ids.includes(course.id)}
                onChange={() => toggle(course.id)}
                className="size-5 accent-brand"
              />
              <DateTile
                date={course.startsOn}
                label={dictionary.fields.starts}
                locale={locale}
              />
              <CourseSummary
                course={course}
                locale={locale}
                dictionary={dictionary}
              />
              <span className="max-lg:col-start-3 empty:hidden">
                {course.status ? (
                  <StatusBadge
                    status={course.status}
                    labels={dictionary.status}
                  />
                ) : (
                  course.isEmployeesOnly && (
                    <span className="text-sm text-muted">
                      {labels.notForSupervisors}
                    </span>
                  )
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>

      {chosen.length > 0 && (
        <div className="sticky bottom-4 z-10 mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-brand bg-surface p-3 shadow-lg sm:px-5">
          <p role="status" className="me-auto font-medium">
            {formatCount(chosen.length, selectedForms, locale)}
          </p>
          <button
            type="button"
            onClick={() => setIds([])}
            className={secondaryButton}
          >
            {labels.clear}
          </button>
          <Popup
            label={labels.request}
            className={primaryButton}
            title={labels.popup.title}
            intro={labels.popup.intro}
            closeLabel={common.close}
          >
            <RequestCoursesForm
              courses={chosen}
              onSent={() => setIds([])}
              {...shared}
            />
          </Popup>
        </div>
      )}
    </div>
  );
}

type RequestCoursesFormProps = SharedProps & {
  courses: Course[];
  onSent: () => void;
};

/** A note and files for each chosen course. */
function RequestCoursesForm({
  courses,
  noteHint,
  attachmentTypes,
  locale,
  dictionary,
  onSent,
}: RequestCoursesFormProps) {
  const close = useClosePopup();
  const { attachments, common, courseForm } = dictionary;
  const labels = dictionary.courses.popup;
  // Kept while the list behind the popup reloads.
  const [items] = useState(courses);
  const [files, setFiles] = useState<Record<number, File[]>>({});
  const [fileErrors, setFileErrors] = useState<
    Record<number, FileError | undefined>
  >({});

  const { errors, saveFailed, isSaving, handleSubmit } =
    useSaveForm<RequestCoursesErrors>({
      fields: [],
      validate: () => ({}),
      save: (form) => {
        for (const { id } of items) {
          form.append("course", String(id));
          for (const file of files[id] ?? []) form.append(`files-${id}`, file);
        }
        return requestCourses(form);
      },
      onSaved: () => {
        setNotice(labels.saved);
        close();
        onSent();
      },
    });

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <ul className="grid gap-4">
        {items.map((course) => (
          <li
            key={course.id}
            className="grid gap-4 rounded-lg border border-line p-4"
          >
            <CourseSummary
              course={course}
              locale={locale}
              dictionary={dictionary}
            />
            <NoteField
              name={`note-${course.id}`}
              label={labels.note}
              optional={common.optional}
              hint={noteHint}
            />
            {attachmentTypes.length > 0 && (
              <AttachmentField
                files={files[course.id] ?? []}
                types={attachmentTypes}
                error={fileErrors[course.id]}
                locale={locale}
                labels={attachments}
                onChange={(changed, error) => {
                  setFiles({ ...files, [course.id]: changed });
                  setFileErrors({ ...fileErrors, [course.id]: error });
                }}
              />
            )}
          </li>
        ))}
      </ul>
      {errors.note && <FormAlert message={courseForm.errors.note} />}
      {errors.files && <FormAlert message={labels.fileError} />}
      {saveFailed && <FormAlert message={labels.failed} />}
      <FormButtons
        isSaving={isSaving}
        label={labels.submit}
        savingLabel={labels.submitting}
        cancelLabel={common.cancel}
      />
    </form>
  );
}
