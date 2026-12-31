import type { Details } from "@/data/notifications";
import { translateName } from "@/data/employees";
import { isRole } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { formatMoment } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

/** Puts the values in the places such as {name}. */
export function fillText(
  text: string,
  values: Record<string, string | number | null | undefined>,
) {
  return text.replace(/\{(\w+)\}/g, (place, key) =>
    key in values ? String(values[key] ?? "–") : place,
  );
}

/** Writes a notification or a log entry in the language of the page. */
export function describe(
  text: string,
  details: Details,
  dictionary: Dictionary,
  locale: Locale,
) {
  const values: Record<string, string> = {};
  for (const [key, value] of Object.entries(details)) {
    const plain = String(value ?? "–");
    if (key === "until" && value) values[key] = formatMoment(plain, locale, true);
    else if (key === "person") values[key] = translateName(plain)[locale];
    else if ((key === "role" || key === "before") && isRole(plain))
      values[key] = dictionary.roles[plain];
    else values[key] = plain;
  }
  // Courses and departments can have an Arabic name next to the first one.
  if (locale === "ar") {
    for (const key of ["course", "name"]) {
      const arabic = details[`${key}_ar`];
      if (arabic) values[key] = String(arabic);
    }
  }
  return fillText(text, values);
}
