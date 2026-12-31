import type { Locale } from "@/lib/i18n";

// Employees and departments are in the Supabase tables `employees` and
// `departments`. Made-up data only.

type Translated = Record<Locale, string>;

export type Department = Translated;

export type SavedDepartment = Department & { id: number };

export type Employee = {
  id: number;
  name: Translated;
  department: Department;
  /** Where the photo is saved. Null when there is none. */
  photo: string | null;
};

const labels = [
  { en: "Employee", ar: "موظف" },
  { en: "Supervisor", ar: "مشرف" },
  { en: "Manager", ar: "مدير" },
  { en: "Admin", ar: "مسؤول النظام" },
];

/** Made-up labels such as "Employee 118" are translated. Other names stay as typed. */
export function translateName(text: string): Translated {
  const plain = text.trim();
  const [, word, number] = plain.match(/^(\S+)\s+(\d+)$/) ?? [];
  const label = labels.find(
    ({ en, ar }) => en.toLowerCase() === word?.toLowerCase() || ar === word,
  );
  return label
    ? { en: `${label.en} ${number}`, ar: `${label.ar} ${number}` }
    : { en: plain, ar: plain };
}
