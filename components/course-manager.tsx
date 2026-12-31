import { deleteCourse } from "@/app/actions";
import { ConfirmForm } from "@/components/confirm-form";
import { CourseForm } from "@/components/course-form";
import { CourseSummary } from "@/components/course-summary";
import { DateTile } from "@/components/date-tile";
import { Popup } from "@/components/popup";
import type { Course } from "@/data/courses";
import type { SavedDepartment } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import { dangerButton, secondaryButton } from "@/lib/button-styles";
import { fillText } from "@/lib/fill-text";
import type { Locale } from "@/lib/i18n";

type CourseManagerProps = {
  courses: Course[];
  departments: SavedDepartment[];
  locale: Locale;
  dictionary: Dictionary;
};

/** The available courses with Edit and Delete. */
export function CourseManager({
  courses,
  departments,
  locale,
  dictionary,
}: CourseManagerProps) {
  const { common, courseForm, courses: labels, fields, remove } = dictionary;

  return (
    <ul className="mt-8 divide-y divide-line rounded-xl border border-line bg-surface">
      {courses.map((course) => {
        const title = course.title[locale];
        return (
          <li
            key={course.id}
            className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-4 p-4 sm:p-5 lg:grid-cols-[4rem_minmax(0,1fr)_auto]"
          >
            <DateTile
              date={course.startsOn}
              label={fields.starts}
              locale={locale}
            />
            <CourseSummary
              course={course}
              showAudience
              locale={locale}
              dictionary={dictionary}
            />
            <div className="flex gap-3 max-lg:col-span-2">
              <Popup
                label={labels.edit}
                ariaLabel={`${labels.edit}: ${title}`}
                className={`${secondaryButton} max-sm:flex-1`}
                title={labels.editTitle}
                intro={courseForm.publish.intro}
                closeLabel={common.close}
              >
                <CourseForm
                  kind="publish"
                  course={course}
                  departments={departments}
                  locale={locale}
                  dictionary={dictionary}
                />
              </Popup>
              <Popup
                label={remove.open}
                ariaLabel={`${remove.open}: ${title}`}
                className={`${dangerButton} max-sm:flex-1`}
                title={fillText(remove.title, { name: title })}
                intro={labels.deleteIntro}
                closeLabel={common.close}
              >
                <ConfirmForm
                  label={remove.open}
                  savingLabel={remove.submitting}
                  cancelLabel={remove.cancel}
                  failed={remove.failed}
                  className={dangerButton}
                  run={deleteCourse.bind(null, course.id)}
                  notices={{ done: labels.deleted }}
                />
              </Popup>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
