import { requestStatuses, type TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { filterByStatus, type StatusFilterValue } from "@/lib/filter-requests";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type StatusFilterProps = {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
  requests: TrainingRequest[];
  locale: Locale;
  dictionary: Dictionary;
  /** Adds the requests that wait for the user's decision. */
  canDecide: boolean;
};

export function StatusFilter({
  value,
  onChange,
  requests,
  locale,
  dictionary,
  canDecide,
}: StatusFilterProps) {
  const options: StatusFilterValue[] = [
    "all",
    ...(canDecide ? (["mine"] as const) : []),
    ...requestStatuses,
  ];
  const labels = {
    ...dictionary.status,
    all: dictionary.filters.all,
    mine: dictionary.requests.waitingForMe,
  };

  return (
    <div
      role="group"
      aria-label={dictionary.filters.statusLabel}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => {
        const count = filterByStatus(requests, option).length;

        return (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium hover:border-brand aria-pressed:border-fill aria-pressed:bg-fill aria-pressed:text-white"
          >
            {labels[option]}
            <span className="tabular-nums">{formatNumber(count, locale)}</span>
          </button>
        );
      })}
    </div>
  );
}
