import type { Locale } from "@/lib/i18n";

// Made-up employees only. Never put real names or civil IDs here.
// The requests themselves are in the Supabase table `training_requests`.

export const requestStatuses = ["pending", "approved", "rejected"] as const;

export type RequestStatus = (typeof requestStatuses)[number];

/** The first one is the default in the New Request form. */
export const currencies = ["KWD", "USD"] as const;

export type Currency = (typeof currencies)[number];

type Translated = Record<Locale, string>;

export type TrainingRequest = {
  id: string;
  employee: Translated;
  department: Translated;
  /** As the employee typed it, in either language. */
  course: string;
  /** Only set when the course is not in the page's language. */
  translatedCourse?: string;
  submittedOn: string;
  startsOn: string;
  days: number;
  cost: number;
  currency: Currency;
  status: RequestStatus;
};

const departments = {
  finance: { en: "Finance", ar: "المالية" },
  hr: { en: "Human Resources", ar: "الموارد البشرية" },
  it: { en: "Information Technology", ar: "تقنية المعلومات" },
  service: { en: "Customer Service", ar: "خدمة العملاء" },
  operations: { en: "Operations", ar: "العمليات" },
} satisfies Record<string, Translated>;

function employee(number: number): Translated {
  return { en: `Employee ${number}`, ar: `موظف ${number}` };
}

/** Made-up employees offered in the New Request form. */
export const sampleEmployees = [
  { number: 103, department: departments.finance },
  { number: 106, department: departments.hr },
  { number: 108, department: departments.it },
  { number: 109, department: departments.hr },
  { number: 112, department: departments.it },
  { number: 115, department: departments.service },
  { number: 118, department: departments.service },
  { number: 121, department: departments.operations },
  { number: 124, department: departments.operations },
].map((item) => ({ ...item, name: employee(item.number) }));

/** The table only stores the employee number. Names and departments come from here. */
export function getEmployee(number: number) {
  const found = sampleEmployees.find((item) => item.number === number);
  return {
    name: found?.name ?? employee(number),
    department: found?.department ?? { en: "–", ar: "–" },
  };
}
