import { deleteCourse } from "@/app/actions";
import { DateTile } from "@/components/date-tile";
import { DeleteButton } from "@/components/delete-button";
import { EditCourseButton } from "@/components/edit-buttons";
import { RequestButton } from "@/components/request-button";
import type { Course } from "@/data/courses";
import type { Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { secondaryButton } from "@/lib/button-styles";
import { formatCount, formatDate, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type CourseRowProps = {
  course: Course;
  /** Supervisors and managers can edit. Only managers can delete. */
  role: Role;
  locale: Locale;
  dictionary: Dictionary;
};

export function CourseRow({ course, role, locale, dictionary }: CourseRowProps) {
  const { add, available, currencies, days, fields, remove } = dictionary;
  const title = course.title[locale];
  const button = `${secondaryButton} max-sm:flex-1`;

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-4 p-4 sm:p-5 lg:grid-cols-[4rem_minmax(0,1fr)_auto] lg:items-center">
      <DateTile date={course.startsOn} label={fields.starts} locale={locale} />
      <div>
        <h2 className="font-semibold wrap-anywhere">{title}</h2>
        <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          <time dateTime={course.startsOn}>
            {formatDate(course.startsOn, locale)}
          </time>
          <span>{formatCount(course.days, days, locale)}</span>
          <span className="tabular-nums">
            {formatNumber(course.cost, locale)} {currencies[course.currency]}
          </span>
          {role !== "employee" && (
            <span>
              {available.audience}{" "}
              <bdi>{course.department?.[locale] ?? available.everyone}</bdi>
            </span>
          )}
        </p>
      </div>
      <div className="flex flex-wrap gap-3 max-lg:col-span-2">
        <RequestButton
          course={course}
          aria-label={`${available.request}: ${title}`}
          className={`${secondaryButton} max-sm:w-full`}
        >
          {available.request}
        </RequestButton>
        {role !== "employee" && (
          <EditCourseButton
            role={role}
            course={course}
            aria-label={`${available.edit}: ${title}`}
            className={button}
          >
            {available.edit}
          </EditCourseButton>
        )}
        {role === "manager" && (
          <DeleteButton
            subject={title}
            labels={remove}
            intro={available.deleteIntro}
            closeLabel={add.close}
            remove={deleteCourse.bind(null, course.id)}
          />
        )}
      </div>
    </li>
  );
}
