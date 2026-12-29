import type { Locale } from "@/lib/i18n";

/** Guesses the language from the letters. Null when there are none, as in "2027". */
export function detectLanguage(text: string): Locale | null {
  const arabic = text.match(/\p{Script=Arabic}/gu)?.length ?? 0;
  const latin = text.match(/\p{Script=Latin}/gu)?.length ?? 0;
  if (arabic === 0 && latin === 0) return null;
  return arabic >= latin ? "ar" : "en";
}
