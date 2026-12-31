import "server-only";
import { cacheLife } from "next/cache";
import type { TrainingRequest } from "@/data/requests";
import { detectLanguage } from "@/lib/detect-language";
import type { Locale } from "@/lib/i18n";

type MyMemoryResponse = {
  responseStatus: number | string;
  quotaFinished?: boolean | null;
  responseData: { translatedText: string | null };
};

const entities: Record<string, string> = {
  "&#39;": "'",
  "&quot;": '"',
  "&lt;": "<",
  "&gt;": ">",
  "&amp;": "&",
};

/**
 * Sends the course name to MyMemory, a free public service, so keep it made-up.
 * Successful answers are remembered. Errors are thrown, so they are tried again.
 */
async function fetchTranslation(text: string, from: Locale, to: Locale) {
  "use cache";
  cacheLife("max");

  const query = new URLSearchParams({ q: text, langpair: `${from}|${to}` });
  const response = await fetch(
    `https://api.mymemory.translated.net/get?${query}`,
    { signal: AbortSignal.timeout(4000) },
  );
  if (!response.ok) throw new Error(`Translation: ${response.status}`);

  const result: MyMemoryResponse = await response.json();
  const translated = result.responseData.translatedText
    ?.replace(/&(#39|quot|lt|gt|amp);/g, (entity) => entities[entity])
    .trim()
    // The service sometimes ends a name with a full stop, like a sentence.
    .replace(/(?<!\.)\.$/, "");
  // When the daily limit is used up, the text is a warning, not a translation.
  if (Number(result.responseStatus) !== 200 || result.quotaFinished || !translated) {
    throw new Error(`Translation: ${result.responseStatus}`);
  }
  return translated;
}

/** Adds a translation when the course is not in the page's language. */
export async function translateCourse(
  request: TrainingRequest,
  locale: Locale,
): Promise<TrainingRequest> {
  const language = detectLanguage(request.course);
  if (!language || language === locale) return request;

  try {
    const translated = await fetchTranslation(request.course, language, locale);
    // Names such as "ICDL" can come back unchanged.
    if (translated === request.course) return request;
    return { ...request, translatedCourse: translated, isMachineTranslated: true };
  } catch (error) {
    // The list still works: it shows the name as it was typed.
    console.error(error);
    return request;
  }
}
