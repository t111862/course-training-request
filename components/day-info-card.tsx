"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/dictionaries/en";
import { fetchDayInfo, type DayInfo } from "@/lib/day-info";
import { formatTime } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type DayInfoCardProps = {
  date: string;
  locale: Locale;
  labels: Dictionary["courseForm"]["dayInfo"];
};

/** Hijri date, Dhuhr and Asr times for the chosen date. */
export function DayInfoCard({ date, locale, labels }: DayInfoCardProps) {
  const [result, setResult] = useState<{
    date: string;
    info: DayInfo | null;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchDayInfo(date, controller.signal)
      .then((info) => setResult({ date, info }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ date, info: null });
      });
    return () => controller.abort();
  }, [date]);

  // A result for an earlier date is never shown under the new one.
  const current = result?.date === date ? result : null;
  const info = current?.info;
  const items = [
    { label: labels.hijri, value: info?.hijri[locale] },
    { label: labels.dhuhr, value: info && formatTime(info.dhuhr, locale) },
    { label: labels.asr, value: info && formatTime(info.asr, locale) },
  ];

  return (
    <div
      role="status"
      aria-busy={!current}
      className="mt-2 rounded-lg bg-brand-soft px-4 py-3"
    >
      {current && !info ? (
        <p className="text-sm">{labels.failed}</p>
      ) : (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-[2fr_1fr_1fr]">
          {items.map(({ label, value }) => (
            <div key={label} className="min-w-0 max-sm:first:col-span-2">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-medium text-brand">{value ?? "…"}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
