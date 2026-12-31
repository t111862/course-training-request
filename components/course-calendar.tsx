"use client";

import { useState } from "react";
import type { Dictionary } from "@/dictionaries/en";
import {
  addMonths,
  getEndDate,
  getMonthDays,
  getToday,
  isWeekend,
} from "@/lib/dates";
import {
  formatDate,
  formatDay,
  formatMonthYear,
  formatWeekday,
} from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type CourseCalendarProps = {
  startsOn: string;
  days: number;
  locale: Locale;
  labels: Dictionary["courseForm"]["calendar"];
  onChoose: (date: string) => void;
};

/** 3 January 2027 is a Sunday, the first day of the week in Kuwait. */
const weekdays = [3, 4, 5, 6, 7, 8, 9].map((day) => `2027-01-0${day}`);

const arrowButton =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-brand-soft disabled:cursor-default disabled:opacity-40";

/** A month from Sunday to Saturday. Friday and Saturday, the weekend, are shaded. */
export function CourseCalendar({
  startsOn,
  days,
  locale,
  labels,
  onChoose,
}: CourseCalendarProps) {
  const today = getToday();
  const [moved, setMoved] = useState<{ from: string; month: string }>();
  // Choosing another date shows its month again.
  const month =
    moved?.from === startsOn ? moved.month : (startsOn || today).slice(0, 7);
  const endsOn = startsOn && days >= 1 ? getEndDate(startsOn, days) : startsOn;
  const move = (months: number) =>
    setMoved({ from: startsOn, month: addMonths(month, months) });

  return (
    <div
      role="group"
      aria-label={labels.label}
      className="rounded-lg border border-line p-2 sm:p-3"
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label={labels.previous}
          disabled={month <= today.slice(0, 7)}
          onClick={() => move(-1)}
          className={arrowButton}
        >
          <Arrow className="rtl:rotate-180" />
        </button>
        <p aria-live="polite" className="font-medium">
          {formatMonthYear(month, locale)}
        </p>
        <button
          type="button"
          aria-label={labels.next}
          onClick={() => move(1)}
          className={arrowButton}
        >
          <Arrow className="rotate-180 rtl:rotate-0" />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-sm">
        {weekdays.map((day) => (
          <span
            key={day}
            aria-hidden="true"
            className={`py-1 text-xs ${isWeekend(day) ? "text-pending" : "text-muted"}`}
          >
            <span className="max-sm:hidden">
              {formatWeekday(day, locale, "short")}
            </span>
            <span className="sm:hidden">
              {formatWeekday(day, locale, "narrow")}
            </span>
          </span>
        ))}
        {getMonthDays(month).map((day, index) => {
          if (!day) return <span key={index} />;
          const isCourseDay =
            startsOn !== "" && day >= startsOn && day <= endsOn;
          const isEdge = day === startsOn || day === endsOn;
          return (
            <button
              key={day}
              type="button"
              disabled={day < today}
              aria-pressed={day === startsOn}
              aria-label={`${formatWeekday(day, locale)}, ${formatDate(day, locale)}${isWeekend(day) ? ` (${labels.weekend})` : ""}`}
              onClick={() => onChoose(day)}
              className={`min-h-10 cursor-pointer tabular-nums hover:outline-2 hover:-outline-offset-2 hover:outline-brand disabled:cursor-default disabled:opacity-40 disabled:hover:outline-none ${
                isCourseDay && isEdge
                  ? "bg-fill font-semibold text-white"
                  : isCourseDay
                    ? "bg-brand-soft font-medium text-brand"
                    : isWeekend(day)
                      ? "bg-page text-pending"
                      : ""
              }`}
            >
              {formatDay(day, locale)}
            </button>
          );
        })}
      </div>
      <p aria-hidden="true" className="mt-2 flex flex-wrap gap-x-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-3 border border-line bg-page" />
          {labels.weekend}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 bg-fill" />
          {labels.course}
        </span>
      </p>
    </div>
  );
}

function Arrow({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={`size-3.5 fill-none stroke-current stroke-2 ${className}`}
    >
      <path d="M8 2L4 6l4 4" />
    </svg>
  );
}
