import type { Currency } from "@/data/requests";

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

export type Dictionary = {
  siteName: string;
  siteDescription: string;
  skipToContent: string;
  language: { label: string; en: string; ar: string };
  nav: { label: string; requested: string; available: string };
  home: {
    title: string;
    intro: string;
    newRequest: string;
    saved: string;
    loading: string;
    loadFailed: { title: string; body: string };
  };
  available: {
    title: string;
    intro: string;
    request: string;
    loading: string;
    loadFailed: { title: string; body: string };
    empty: { title: string; body: string };
  };
  add: {
    menu: string;
    employee: string;
    department: string;
    close: string;
    loading: string;
    loadFailed: string;
  };
  departmentForm: {
    title: string;
    intro: string;
    nameEn: string;
    nameAr: string;
    submit: string;
    submitting: string;
    saved: string;
    saveFailed: string;
    errors: { nameEn: string; nameAr: string; taken: string };
  };
  employeeForm: {
    title: string;
    intro: string;
    id: string;
    idHint: string;
    name: string;
    nameHint: string;
    department: string;
    departmentPlaceholder: string;
    departmentHint: string;
    submit: string;
    submitting: string;
    saved: string;
    saveFailed: string;
    errors: { id: string; idTaken: string; name: string; department: string };
  };
  form: {
    title: string;
    intro: string;
    employee: string;
    employeePlaceholder: string;
    employeeHint: string;
    employeeCard: { id: string; name: string; department: string };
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
    employeeId: string;
    submitted: string;
    duration: string;
    cost: string;
    status: string;
  };
  translated: string;
  currencies: Record<Currency, string>;
  days: PluralForms;
  results: PluralForms;
  courseResults: PluralForms;
  empty: { title: string; body: string; action: string };
  notFound: { title: string; body: string; action: string };
};

export const en: Dictionary = {
  siteName: "Training Requests",
  siteDescription: "Training requests submitted by employees to their manager.",
  skipToContent: "Skip to content",
  language: { label: "Language", en: "English", ar: "العربية" },
  nav: {
    label: "Main",
    requested: "Requested",
    available: "Available",
  },
  home: {
    title: "Requested courses",
    intro: "Every course your employees have requested, newest first.",
    newRequest: "New request",
    saved: "Request submitted.",
    loading: "Loading requests…",
    loadFailed: {
      title: "The requests could not be loaded",
      body: "Reload the page to try again.",
    },
  },
  available: {
    title: "Available courses",
    intro: "Courses that have not started yet, soonest first.",
    request: "Request course",
    loading: "Loading courses…",
    loadFailed: {
      title: "The courses could not be loaded",
      body: "Reload the page to try again.",
    },
    empty: {
      title: "No courses are available now",
      body: "New courses appear here when they are added.",
    },
  },
  add: {
    menu: "Add",
    employee: "Add employee",
    department: "Add department",
    close: "Close",
    loading: "Loading…",
    loadFailed:
      "The form could not be loaded. Close this window and try again.",
  },
  departmentForm: {
    title: "New department",
    intro: "Save a department so you can choose it for new employees.",
    nameEn: "Name in English",
    nameAr: "Name in Arabic",
    submit: "Save department",
    submitting: "Saving…",
    saved: "Department saved. You can now choose it for new employees:",
    saveFailed:
      "The department was not saved. Check your connection and save again.",
    errors: {
      nameEn: "Enter the name in English letters.",
      nameAr: "Enter the name in Arabic letters.",
      taken: "A department already has one of these names.",
    },
  },
  employeeForm: {
    title: "New employee",
    intro: "Save an employee so you can request courses for them.",
    id: "Employee ID",
    idHint: "Up to 6 digits. Never use a civil ID.",
    name: "Name",
    nameHint: "Use a made-up label, such as Employee 125.",
    department: "Department",
    departmentPlaceholder: "Choose a department",
    departmentHint: "Not listed? Save it first from Add, then Add department.",
    submit: "Save employee",
    submitting: "Saving…",
    saved: "Employee saved. You can now request courses for them:",
    saveFailed:
      "The employee was not saved. Check your connection and save again.",
    errors: {
      id: "Enter a whole number from 1 to 999,999.",
      idTaken: "Another employee already has this ID.",
      name: "Enter the employee's name.",
      department: "Choose a department.",
    },
  },
  form: {
    title: "New course request",
    intro: "Fill in the training details and send them to your manager.",
    employee: "Employee",
    employeePlaceholder: "Choose an employee",
    employeeHint: "Only saved employees are listed.",
    employeeCard: { id: "ID", name: "Name", department: "Department" },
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
    searchPlaceholder: "Course, employee, ID or department",
    statusLabel: "Filter by status",
    all: "All",
  },
  status: { pending: "Pending", approved: "Approved", rejected: "Rejected" },
  fields: {
    starts: "Starts",
    course: "Course",
    employee: "Employee",
    employeeId: "ID",
    submitted: "Submitted",
    duration: "Duration",
    cost: "Price",
    status: "Status",
  },
  translated: "Translated",
  currencies: { KWD: "KWD", USD: "USD" },
  days: { one: "{count} day", other: "{count} days" },
  results: { one: "{count} request", other: "{count} requests" },
  courseResults: { one: "{count} course", other: "{count} courses" },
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
