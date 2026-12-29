import { DateTile } from "@/components/date-tile";
import { RequestButton } from "@/components/request-button";
import type { Course } from "@/data/courses";
import type { Dictionary } from "@/dictionaries/en";
import { secondaryButton } from "@/lib/button-styles";
import { formatCount, formatDate, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type CourseRowProps = {
  course: Course;
  locale: Locale;
  dictionary: Dictionary;
};

export function CourseRow({ course, locale, dictionary }: CourseRowProps) {
  const { available, currencies, days, fields } = dictionary;
  const title = course.title[locale];

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-4 p-4 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:items-center sm:p-5">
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
        </p>
      </div>
      <RequestButton
        course={course}
        aria-label={`${available.request}: ${title}`}
        className={`${secondaryButton} max-sm:col-span-2`}
      >
        {available.request}
      </RequestButton>
    </li>
  );
}
