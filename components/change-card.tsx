import { decideCourseChange } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { DecisionButtons } from "@/components/decision-buttons";
import { StatusBadge } from "@/components/status-badge";
import type { CourseChange, CourseDetails } from "@/data/courses";
import type { Dictionary } from "@/dictionaries/en";
import { formatCount, formatDate, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type ChangeCardProps = {
  change: CourseChange;
  canDecide: boolean;
  locale: Locale;
  dictionary: Dictionary;
};

/** One new course or edit. While an edit waits, what it replaces is shown too. */
export function ChangeCard({
  change,
  canDecide,
  locale,
  dictionary,
}: ChangeCardProps) {
  const { approvals, courseForm, currencies, days, decision, fields, status } =
    dictionary;

  const describe = (course: CourseDetails) => [
    { label: courseForm.titleEn, value: course.title.en },
    { label: courseForm.titleAr, value: course.title.ar },
    { label: fields.starts, value: formatDate(course.startsOn, locale) },
    { label: fields.duration, value: formatCount(course.days, days, locale) },
    {
      label: fields.cost,
      value: `${formatNumber(course.cost, locale)} ${currencies[course.currency]}`,
    },
  ];
  const before =
    change.status === "pending" && change.current
      ? describe(change.current)
      : null;

  return (
    <li className="rounded-xl border border-line bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-brand">
            {change.isNew ? approvals.newCourse : approvals.editedCourse}
          </p>
          <h2 className="text-lg font-semibold wrap-anywhere">
            {change.title[locale]}
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
            <span className="flex items-center gap-2">
              <Avatar
                name={change.sender.name[locale]}
                photo={change.sender.photo}
                locale={locale}
              />
              <span>
                {approvals.sentBy} <bdi>{change.sender.name[locale]}</bdi>
              </span>
            </span>
            <bdi>{change.department[locale]}</bdi>
            <time dateTime={change.submittedOn}>
              {formatDate(change.submittedOn, locale)}
            </time>
          </p>
        </div>
        <StatusBadge status={change.status} labels={status} />
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-6">
        {describe(change).map(({ label, value }, index) => {
          const old = before?.[index].value;
          return (
            <div
              key={label}
              className={`min-w-0 ${index < 2 ? "sm:col-span-3" : "sm:col-span-2"}`}
            >
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="wrap-anywhere">
                <bdi>{value}</bdi>
                {old !== undefined && old !== value && (
                  <span className="block text-sm text-pending">
                    {approvals.before} <bdi>{old}</bdi>
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      {canDecide && (
        <div className="mt-5">
          <DecisionButtons
            subject={change.title[locale]}
            labels={decision}
            decide={decideCourseChange.bind(null, change.id)}
          />
        </div>
      )}
    </li>
  );
}
