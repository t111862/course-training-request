import { RequestRow, requestColumns } from "@/components/request-row";
import type { SavedDepartment } from "@/data/employees";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type RequestListProps = {
  requests: TrainingRequest[];
  locale: Locale;
  dictionary: Dictionary;
  departments: SavedDepartment[];
};

export function RequestList({
  requests,
  locale,
  dictionary,
  departments,
}: RequestListProps) {
  const { fields } = dictionary;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      {/* Column titles for wide screens. Each row repeats them for screen readers. */}
      <div
        aria-hidden="true"
        className={`hidden border-b border-line px-5 py-3 text-sm text-muted lg:grid ${requestColumns}`}
      >
        <span className="text-center">{fields.starts}</span>
        <span>{fields.course}</span>
        <span>{fields.employee}</span>
        <span>{fields.submitted}</span>
        <span>{fields.duration}</span>
        <span>{fields.cost}</span>
        <span>{fields.status}</span>
      </div>
      <ul className="divide-y divide-line">
        {requests.map((request) => (
          <RequestRow
            key={request.id}
            request={request}
            locale={locale}
            dictionary={dictionary}
            departments={departments}
          />
        ))}
      </ul>
    </div>
  );
}
