import { AttachmentList } from "@/components/attachment-list";
import { Avatar } from "@/components/avatar";
import { DateTile } from "@/components/date-tile";
import { DecisionButtons } from "@/components/decision-buttons";
import { RequestField } from "@/components/request-field";
import { StatusBadge } from "@/components/status-badge";
import type { SavedDepartment } from "@/data/employees";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { getEndDate } from "@/lib/dates";
import {
  formatCount,
  formatDate,
  formatPeriod,
  formatPrice,
} from "@/lib/format";
import type { Locale } from "@/lib/i18n";

/** Shared by the list header and the rows so the columns line up. */
export const requestColumns =
  "lg:grid-cols-[4rem_minmax(0,2.2fr)_minmax(0,1.5fr)_minmax(0,1fr)_4.5rem_6rem_8.5rem] lg:gap-x-5";

type RequestRowProps = {
  request: TrainingRequest;
  locale: Locale;
  dictionary: Dictionary;
  /** Offered when a suggested course is approved. */
  departments: SavedDepartment[];
};

export function RequestRow({
  request,
  locale,
  dictionary,
  departments,
}: RequestRowProps) {
  const { common, fields, requests } = dictionary;
  const { employee } = request;

  return (
    <li
      className={`grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 gap-y-4 p-4 sm:p-5 lg:items-center ${requestColumns}`}
    >
      <DateTile date={request.startsOn} label={fields.starts} locale={locale} />

      <div>
        <h2 className="font-semibold wrap-anywhere">
          <bdi>{request.translatedCourse ?? request.course}</bdi>
          {request.isMachineTranslated && ` (${dictionary.translated})`}
        </h2>
        <p className="text-sm text-muted">
          <bdi>{request.id}</bdi> ·{" "}
          {formatPeriod(
            request.startsOn,
            getEndDate(request.startsOn, request.days),
            locale,
          )}
        </p>
        <p className="flex flex-wrap gap-x-4 text-sm empty:hidden">
          {request.isSuggestion && (
            <span className="font-medium text-brand">{requests.suggestion}</span>
          )}
          {request.link && (
            <a
              href={request.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand underline underline-offset-4"
            >
              {requests.link}
              <span className="sr-only">: {request.id}</span>
            </a>
          )}
        </p>
      </div>

      <dl className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-5 lg:contents">
        <RequestField label={fields.employee} fullRowOnPhone>
          <span className="flex items-center gap-2">
            <Avatar
              name={employee.name[locale]}
              photo={employee.photo}
              locale={locale}
            />
            <bdi className="min-w-0 wrap-anywhere">{employee.name[locale]}</bdi>
          </span>
          <span className="block text-sm text-muted">
            <bdi>{employee.department[locale]}</bdi>
          </span>
          <span className="block text-sm text-muted">
            {fields.employeeId} <bdi>{employee.id}</bdi>
          </span>
        </RequestField>
        <RequestField label={fields.submitted}>
          <time dateTime={request.submittedOn}>
            {formatDate(request.submittedOn, locale)}
          </time>
        </RequestField>
        <RequestField label={fields.duration}>
          {formatCount(request.days, dictionary.days, locale)}
        </RequestField>
        <RequestField label={fields.cost}>
          <span className="tabular-nums">
            {formatPrice(
              request.cost,
              { currency: common.currency, unknown: common.unknownPrice },
              locale,
            )}
          </span>
        </RequestField>
        <RequestField label={fields.status}>
          <StatusBadge status={request.status} labels={dictionary.status} />
        </RequestField>
      </dl>

      {request.notes.length > 0 && (
        <ul className="col-span-full grid gap-1 rounded-lg bg-page px-4 py-3 text-sm lg:col-start-2">
          {request.notes.map(({ author, text }) => (
            <li key={author} className="wrap-anywhere">
              <span className="text-muted">{requests.notes[author]}</span>{" "}
              <bdi className="whitespace-pre-line">{text}</bdi>
            </li>
          ))}
        </ul>
      )}

      {request.attachments.length > 0 && (
        <div className="col-span-full lg:col-start-2">
          <AttachmentList
            attachments={request.attachments}
            locale={locale}
            labels={dictionary.attachments}
          />
        </div>
      )}

      {request.decision && (
        <div className="col-span-full lg:col-start-2">
          <DecisionButtons
            request={request}
            step={request.decision}
            departments={departments}
            locale={locale}
            dictionary={dictionary}
          />
        </div>
      )}
    </li>
  );
}
