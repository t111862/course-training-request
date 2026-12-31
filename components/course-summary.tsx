import type { Course } from "@/data/courses";
import type { Dictionary } from "@/dictionaries/en";
import { getEndDate } from "@/lib/dates";
import { fillText } from "@/lib/fill-text";
import { formatCount, formatPeriod, formatPrice } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type CourseSummaryProps = {
  course: Course;
  /** For the manager and the admins. */
  showAudience?: boolean;
  locale: Locale;
  dictionary: Dictionary;
};

/** The name, dates, price and page of a course. */
export function CourseSummary({
  course,
  showAudience = false,
  locale,
  dictionary,
}: CourseSummaryProps) {
  const { common, courses, days } = dictionary;
  const audience = course.department
    ? fillText(courses.employeesOf, { department: course.department[locale] })
    : courses.audience[course.audience];

  return (
    <div className="min-w-0">
      <h2 className="font-semibold wrap-anywhere">
        <bdi>{course.title[locale]}</bdi>
      </h2>
      <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        <span>
          {formatPeriod(
            course.startsOn,
            getEndDate(course.startsOn, course.days),
            locale,
          )}
        </span>
        <span>{formatCount(course.days, days, locale)}</span>
        <span className="tabular-nums">
          {formatPrice(
            course.cost,
            { currency: common.currency, unknown: common.unknownPrice },
            locale,
          )}
        </span>
        {showAudience && (
          <span>
            {courses.audienceLabel} <bdi>{audience}</bdi>
          </span>
        )}
        {course.link && (
          <a
            href={course.link}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand underline underline-offset-4"
          >
            {courses.link}
            <span className="sr-only">: {course.title[locale]}</span>
          </a>
        )}
      </p>
    </div>
  );
}
