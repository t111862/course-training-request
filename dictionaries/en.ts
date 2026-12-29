import type { Currency } from "@/data/requests";

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

export type Dictionary = {
  siteName: string;
  siteDescription: string;
  skipToContent: string;
  language: { label: string; en: string; ar: string };
  home: {
    title: string;
    intro: string;
    newRequest: string;
    saved: string;
    loading: string;
    loadFailed: { title: string; body: string };
  };
  form: {
    title: string;
    intro: string;
    employee: string;
    employeePlaceholder: string;
    course: string;
    startsOn: string;
    dayInfo: { hijri: string; dhuhr: string; asr: string; failed: string };
    days: string;
    cost: string;
    costHint: string;
    currency: string;
    submit: string;
    submitting: string;
    cancel: string;
    saveFailed: string;
    errors: {
      employee: string;
      course: string;
      startsOn: string;
      days: string;
      cost: string;
    };
  };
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
  translated: string;
  currencies: Record<Currency, string>;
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
    newRequest: "New request",
    saved: "Request submitted.",
    loading: "Loading requests…",
    loadFailed: {
      title: "The requests could not be loaded",
      body: "Reload the page to try again.",
    },
  },
  form: {
    title: "New request",
    intro: "Fill in the training details and send them to your manager.",
    employee: "Employee",
    employeePlaceholder: "Choose an employee",
    course: "Course name",
    startsOn: "Start date",
    dayInfo: {
      hijri: "Hijri date",
      dhuhr: "Dhuhr prayer",
      asr: "Asr prayer",
      failed:
        "The Hijri date and prayer times could not be loaded. You can still submit your request.",
    },
    days: "Duration in days",
    cost: "Course price",
    costHint: "Enter 0 if the course is free.",
    currency: "Currency",
    submit: "Submit request",
    submitting: "Submitting…",
    cancel: "Cancel",
    saveFailed:
      "The request was not saved. Check your connection and submit again.",
    errors: {
      employee: "Choose an employee.",
      course: "Enter the course name.",
      startsOn: "Choose today or a later date.",
      days: "Enter a whole number from 1 to 365.",
      cost: "Enter an amount from 0 to 99,999.",
    },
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
    cost: "Price",
    status: "Status",
  },
  translated: "Translated",
  currencies: { KWD: "KWD", USD: "USD" },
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
