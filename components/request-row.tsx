import { decideRequest } from "@/app/actions";
import { AttachmentList } from "@/components/attachment-list";
import { Avatar } from "@/components/avatar";
import { DateTile } from "@/components/date-tile";
import { DecisionButtons } from "@/components/decision-buttons";
import { RequestField } from "@/components/request-field";
import { StatusBadge } from "@/components/status-badge";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { formatCount, formatDate, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

/** Shared by the list header and the rows so the columns line up. */
export const requestColumns =
  "lg:grid-cols-[4rem_minmax(0,2.2fr)_minmax(0,1.5fr)_minmax(0,1.3fr)_5rem_6rem_7.5rem] lg:gap-x-5";

type RequestRowProps = {
  request: TrainingRequest;
  locale: Locale;
  dictionary: Dictionary;
};

export function RequestRow({ request, locale, dictionary }: RequestRowProps) {
  const { fields } = dictionary;
  const { employee } = request;

  return (
    <li
      className={`grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 gap-y-4 p-4 sm:p-5 lg:items-center ${requestColumns}`}
    >
      <DateTile date={request.startsOn} label={fields.starts} locale={locale} />

      <div>
        <h2 className="font-semibold wrap-anywhere">
          <bdi>{request.translatedCourse ?? request.course}</bdi>
          {request.translatedCourse && ` (${dictionary.translated})`}
        </h2>
        <p className="text-sm text-muted">
          <bdi>{request.id}</bdi>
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
            {formatNumber(request.cost, locale)} {dictionary.currencies[request.currency]}
          </span>
        </RequestField>
        <RequestField label={fields.status}>
          <StatusBadge status={request.status} labels={dictionary.status} />
        </RequestField>
      </dl>

      {request.attachments.length > 0 && (
        <div className="col-span-full lg:col-start-2">
          <AttachmentList
            attachments={request.attachments}
            locale={locale}
            labels={dictionary.attachments}
          />
        </div>
      )}

      {request.canDecide && (
        <div className="col-span-full lg:col-start-2">
          <DecisionButtons
            subject={request.id}
            labels={dictionary.decision}
            decide={(approve) => decideRequest(request.id, approve)}
          />
        </div>
      )}
    </li>
  );
}
