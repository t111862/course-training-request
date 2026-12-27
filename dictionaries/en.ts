export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

export type Dictionary = {
  siteName: string;
  siteDescription: string;
  skipToContent: string;
  language: { label: string; en: string; ar: string };
  home: { title: string; intro: string };
  filters: {
    searchLabel: string;
    searchPlaceholder: string;
    statusLabel: string;
    all: string;
  };
  status: { pending: string; approved: string; rejected: string };
  fields: {
    starts: string;
    course: string;
    employee: string;
    submitted: string;
    duration: string;
    cost: string;
    status: string;
  };
  currency: string;
  days: PluralForms;
  results: PluralForms;
  empty: { title: string; body: string; action: string };
  notFound: { title: string; body: string; action: string };
};

export const en: Dictionary = {
  siteName: "Training Requests",
  siteDescription: "Training requests submitted by employees to their manager.",
  skipToContent: "Skip to content",
  language: { label: "Language", en: "English", ar: "العربية" },
  home: {
    title: "Submitted requests",
    intro: "Every training request your employees have sent, newest first.",
  },
  filters: {
    searchLabel: "Search requests",
    searchPlaceholder: "Course, employee or department",
    statusLabel: "Filter by status",
    all: "All",
  },
  status: { pending: "Pending", approved: "Approved", rejected: "Rejected" },
  fields: {
    starts: "Starts",
    course: "Course",
    employee: "Employee",
    submitted: "Submitted",
    duration: "Duration",
    cost: "Cost",
    status: "Status",
  },
  currency: "KWD",
  days: { one: "{count} day", other: "{count} days" },
  results: { one: "{count} request", other: "{count} requests" },
  empty: {
    title: "No requests match",
    body: "Try another word or a different status.",
    action: "Clear filters",
  },
  notFound: {
    title: "Page not found",
    body: "This page does not exist or has moved.",
    action: "Go to requests",
  },
};
