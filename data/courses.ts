import type { Currency } from "@/data/requests";
import type { Locale } from "@/lib/i18n";

/** A course on the Available page, from the Supabase table `courses`. */
export type Course = {
  id: number;
  title: Record<Locale, string>;
  startsOn: string;
  days: number;
  cost: number;
  currency: Currency;
};
