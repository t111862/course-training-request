import { formatDate, formatDay, formatMonth, formatWeekday } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type DateTileProps = { date: string; label: string; locale: Locale };

/** Calendar-style tile showing the day the training starts. */
export function DateTile({ date, label, locale }: DateTileProps) {
  return (
    <div className="self-start rounded-lg bg-brand-soft py-2 text-center text-brand lg:self-center">
      <span className="sr-only">
        {label}: {formatDate(date, locale)}
      </span>
      <span aria-hidden="true" className="block text-xs lg:hidden">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="block text-2xl leading-tight font-semibold tabular-nums"
      >
        {formatDay(date, locale)}
      </span>
      <span aria-hidden="true" className="block text-sm">
        {formatMonth(date, locale)}
      </span>
      <span aria-hidden="true" className="block text-xs">
        {formatWeekday(date, locale, "short")}
      </span>
    </div>
  );
}
