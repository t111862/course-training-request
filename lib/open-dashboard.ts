import { notFound } from "next/navigation";
import { pagesOf, type PageName } from "@/data/navigation";
import { isRole } from "@/data/profile";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

/**
 * Reads the language and the dashboard from the address of a page.
 * With `page`, a dashboard that does not have it shows "not found".
 */
export async function openDashboard(
  params: Promise<{ lang: string; role: string }>,
  page?: PageName,
) {
  const { lang, role } = await params;
  if (!hasLocale(lang) || !isRole(role)) notFound();
  if (page && !pagesOf[role].includes(page)) notFound();
  return { locale: lang, role, dictionary: getDictionary(lang) };
}
