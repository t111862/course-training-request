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
