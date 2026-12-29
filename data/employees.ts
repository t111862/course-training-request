import type { Locale } from "@/lib/i18n";

// Employees and departments are in the Supabase tables `employees` and
// `departments`. Made-up data only.

type Translated = Record<Locale, string>;

export type Department = Translated;

export type Employee = {
  id: number;
  name: Translated;
  department: Department;
};

/** Made-up labels such as "Employee 118" are translated. Other names stay as typed. */
export function translateName(text: string): Translated {
  const plain = text.trim();
  const number = plain.match(/^(?:employee|موظف)\s+(\d+)$/i)?.[1];
  return number
    ? { en: `Employee ${number}`, ar: `موظف ${number}` }
    : { en: plain, ar: plain };
}
