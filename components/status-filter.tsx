import { requestStatuses, type TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import type { StatusFilterValue } from "@/lib/filter-requests";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type StatusFilterProps = {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
  requests: TrainingRequest[];
  locale: Locale;
  dictionary: Dictionary;
};

const options: StatusFilterValue[] = ["all", ...requestStatuses];

export function StatusFilter({
  value,
  onChange,
  requests,
  locale,
  dictionary,
}: StatusFilterProps) {
  return (
    <div
      role="group"
      aria-label={dictionary.filters.statusLabel}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => {
        const count =
          option === "all"
            ? requests.length
            : requests.filter((item) => item.status === option).length;

        return (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
          >
            {option === "all" ? dictionary.filters.all : dictionary.status[option]}
            <span className="tabular-nums">{formatNumber(count, locale)}</span>
          </button>
        );
      })}
    </div>
  );
}
