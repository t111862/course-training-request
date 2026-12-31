import type { PluralForms } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

const intlLocales: Record<Locale, string> = {
  en: "en-GB",
  ar: "ar-KW-u-ca-gregory-nu-latn",
};

function formatDatePart(
  isoDate: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions,
) {
  return new Intl.DateTimeFormat(intlLocales[locale], {
    ...options,
    timeZone: "UTC",
  }).format(new Date(isoDate));
}

export function formatDate(isoDate: string, locale: Locale) {
  return formatDatePart(isoDate, locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** The day of a saved moment in Kuwait, with the time when asked for. */
export function formatMoment(isoTime: string, locale: Locale, withTime = false) {
  return new Intl.DateTimeFormat(intlLocales[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime && { hour: "numeric", minute: "2-digit", hour12: true }),
    timeZone: "Asia/Kuwait",
  }).format(new Date(isoTime));
}

export function formatDay(isoDate: string, locale: Locale) {
  return formatDatePart(isoDate, locale, { day: "numeric" });
}

export function formatMonth(isoDate: string, locale: Locale) {
  return formatDatePart(isoDate, locale, { month: "short" });
}

/** Formats an HH:MM time on a 12-hour clock. */
export function formatTime(time: string, locale: Locale) {
  return formatDatePart(`1970-01-01T${time}:00Z`, locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(intlLocales[locale]).format(value);
}

/** Picks the right plural form. Arabic has different words for 1, 2, 3–10 and 11+. */
export function formatCount(count: number, forms: PluralForms, locale: Locale) {
  const form = new Intl.PluralRules(intlLocales[locale]).select(count);
  return (forms[form] ?? forms.other).replace(
    "{count}",
    formatNumber(count, locale),
  );
}

/** 1 KB is 1,024 bytes. */
export function formatKilobytes(bytes: number, unit: string, locale: Locale) {
  const size = new Intl.NumberFormat(intlLocales[locale], {
    maximumFractionDigits: 1,
  }).format(Math.max(bytes / 1024, 0.1));
  return unit.replace("{size}", size);
}

/** Joins texts with commas and "and". */
export function formatList(items: string[], locale: Locale) {
  return new Intl.ListFormat(intlLocales[locale]).format(items);
}

/** The first and the last day, such as "14 – 18 Feb 2027". */
export function formatPeriod(startsOn: string, endsOn: string, locale: Locale) {
  return (
    new Intl.DateTimeFormat(intlLocales[locale], {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
      .formatRange(new Date(startsOn), new Date(endsOn))
      // The server and the browser use different thin spaces around the dash.
      .replace(/[\u2009\u202f\u00a0]/g, " ")
  );
}

export function formatWeekday(
  isoDate: string,
  locale: Locale,
  weekday: "long" | "short" | "narrow" = "long",
) {
  return formatDatePart(isoDate, locale, { weekday });
}

/** Takes a YYYY-MM month. */
export function formatMonthYear(month: string, locale: Locale) {
  return formatDatePart(`${month}-01`, locale, {
    month: "long",
    year: "numeric",
  });
}

/** Prices are in KWD. Null when the price is not known. */
export function formatPrice(
  cost: number | null,
  labels: { currency: string; unknown: string },
  locale: Locale,
) {
  return cost === null
    ? labels.unknown
    : `${formatNumber(cost, locale)} ${labels.currency}`;
}
