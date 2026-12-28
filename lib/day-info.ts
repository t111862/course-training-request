import type { Locale } from "@/lib/i18n";

export type DayInfo = {
  hijri: Record<Locale, string>;
  /** 24-hour Kuwait time, as HH:MM. */
  dhuhr: string;
  asr: string;
};

type AladhanResponse = {
  data: {
    timings: { Dhuhr: string; Asr: string };
    date: {
      hijri: { day: string; month: { en: string; ar: string }; year: string };
    };
  };
};

/** Hijri date and prayer times in Kuwait for a YYYY-MM-DD date. */
export async function fetchDayInfo(
  isoDate: string,
  signal: AbortSignal,
): Promise<DayInfo> {
  const apiDate = isoDate.split("-").reverse().join("-");
  const response = await fetch(
    `https://api.aladhan.com/v1/timingsByCity/${apiDate}?city=Kuwait&country=Kuwait&method=9`,
    { signal },
  );
  if (!response.ok) throw new Error(`Prayer times: ${response.status}`);

  const { data }: AladhanResponse = await response.json();
  const { day, month, year } = data.date.hijri;
  return {
    hijri: {
      en: `${Number(day)} ${month.en} ${year} AH`,
      ar: `${Number(day)} ${month.ar} ${year} هـ`,
    },
    dhuhr: data.timings.Dhuhr.slice(0, 5),
    asr: data.timings.Asr.slice(0, 5),
  };
}
