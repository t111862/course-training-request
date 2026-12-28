import type { Locale } from "@/lib/i18n";

// Made-up sample data only. Never put real names or civil IDs here.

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
  course: Translated;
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

/** Ordered newest first. */
export const trainingRequests: TrainingRequest[] = [
  {
    id: "TR-1012",
    employee: employee(108),
    department: departments.it,
    course: { en: "Cloud Security Fundamentals", ar: "أساسيات أمن الحوسبة السحابية" },
    submittedOn: "2026-12-24",
    startsOn: "2027-02-07",
    days: 5,
    cost: 480,
    currency: "KWD",
    status: "pending",
  },
  {
    id: "TR-1011",
    employee: employee(103),
    department: departments.finance,
    course: { en: "Advanced Excel for Financial Reporting", ar: "إكسل المتقدم لإعداد التقارير المالية" },
    submittedOn: "2026-12-22",
    startsOn: "2027-01-17",
    days: 3,
    cost: 210,
    currency: "KWD",
    status: "pending",
  },
  {
    id: "TR-1010",
    employee: employee(115),
    department: departments.service,
    course: { en: "Handling Difficult Conversations", ar: "التعامل مع المحادثات الصعبة" },
    submittedOn: "2026-12-20",
    startsOn: "2027-01-12",
    days: 1,
    cost: 95,
    currency: "KWD",
    status: "approved",
  },
  {
    id: "TR-1009",
    employee: employee(121),
    department: departments.operations,
    course: { en: "Project Management Professional Preparation", ar: "التحضير لشهادة إدارة المشاريع الاحترافية" },
    submittedOn: "2026-12-17",
    startsOn: "2027-03-01",
    days: 12,
    cost: 1250,
    currency: "USD",
    status: "pending",
  },
  {
    id: "TR-1008",
    employee: employee(106),
    department: departments.hr,
    course: { en: "Interviewing and Selection Skills", ar: "مهارات المقابلات والاختيار" },
    submittedOn: "2026-12-15",
    startsOn: "2027-01-19",
    days: 2,
    cost: 160,
    currency: "KWD",
    status: "approved",
  },
  {
    id: "TR-1007",
    employee: employee(112),
    department: departments.it,
    course: { en: "Introduction to Data Analysis with Python", ar: "مقدمة في تحليل البيانات باستخدام بايثون" },
    submittedOn: "2026-12-13",
    startsOn: "2027-01-24",
    days: 4,
    cost: 390,
    currency: "KWD",
    status: "approved",
  },
  {
    id: "TR-1006",
    employee: employee(118),
    department: departments.service,
    course: { en: "Luxury Hospitality Study Tour", ar: "جولة دراسية في الضيافة الفاخرة" },
    submittedOn: "2026-12-09",
    startsOn: "2027-02-14",
    days: 7,
    cost: 2400,
    currency: "USD",
    status: "rejected",
  },
  {
    id: "TR-1005",
    employee: employee(103),
    department: departments.finance,
    course: { en: "Budget Planning Workshop", ar: "ورشة تخطيط الميزانية" },
    submittedOn: "2026-12-06",
    startsOn: "2027-01-10",
    days: 2,
    cost: 180,
    currency: "KWD",
    status: "approved",
  },
  {
    id: "TR-1004",
    employee: employee(124),
    department: departments.operations,
    course: { en: "Workplace Safety Essentials", ar: "أساسيات السلامة في مكان العمل" },
    submittedOn: "2026-12-02",
    startsOn: "2027-01-05",
    days: 1,
    cost: 60,
    currency: "KWD",
    status: "approved",
  },
  {
    id: "TR-1003",
    employee: employee(109),
    department: departments.hr,
    course: { en: "Labour Law Update", ar: "مستجدات قانون العمل" },
    submittedOn: "2026-11-29",
    startsOn: "2027-01-26",
    days: 2,
    cost: 220,
    currency: "KWD",
    status: "rejected",
  },
];
