import type { Currency } from "@/data/requests";

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

export type Dictionary = {
  siteName: string;
  siteDescription: string;
  skipToContent: string;
  language: { label: string; en: string; ar: string };
  nav: { label: string; requested: string; available: string; profile: string };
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
      course: string;
      startsOn: string;
      days: string;
      cost: string;
    };
  };
  account: {
    name: string;
    nameHint: string;
    email: string;
    password: string;
    passwordHint: string;
    department: string;
    departmentPlaceholder: string;
    extension: string;
    extensionHint: string;
    errors: {
      name: string;
      email: string;
      password: string;
      newPassword: string;
      department: string;
      extension: string;
      wrong: string;
      taken: string;
      unconfirmed: string;
    };
  };
  signIn: {
    title: string;
    intro: string;
    submit: string;
    submitting: string;
    failed: string;
    noAccount: string;
    signUp: string;
  };
  signUp: {
    title: string;
    intro: string;
    loading: string;
    loadFailed: { title: string; body: string };
    submit: string;
    submitting: string;
    failed: string;
    hasAccount: string;
    signIn: string;
  };
  profile: {
    title: string;
    intro: string;
    loading: string;
    loadFailed: { title: string; body: string };
    logOut: string;
    loggingOut: string;
    edit: {
      open: string;
      title: string;
      intro: string;
      submit: string;
      submitting: string;
      cancel: string;
      failed: string;
    };
    remove: {
      open: string;
      title: string;
      intro: string;
      submit: string;
      submitting: string;
      cancel: string;
      failed: string;
      wrongPassword: string;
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
    profile: "Profile",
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
    intro: "Save an employee's ID, name and department.",
    id: "Employee ID",
    idHint: "Up to 6 digits. Never use a civil ID.",
    name: "Name",
    nameHint: "Use a made-up label, such as Employee 125.",
    department: "Department",
    departmentPlaceholder: "Choose a department",
    departmentHint: "Not listed? Save it first from Add, then Add department.",
    submit: "Save employee",
    submitting: "Saving…",
    saved: "Employee saved:",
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
      course: "Enter the course name.",
      startsOn: "Choose today or a later date.",
      days: "Enter a whole number from 1 to 365.",
      cost: "Enter an amount from 0 to 99,999.",
    },
  },
  account: {
    name: "Name",
    nameHint: "Use a made-up name.",
    email: "Email",
    password: "Password",
    passwordHint: "At least 8 characters.",
    department: "Department",
    departmentPlaceholder: "Choose a department",
    extension: "Extension",
    extensionHint: "4 to 6 digits.",
    errors: {
      name: "Enter your name.",
      email: "Enter a valid email, such as name@company.com.",
      password: "Enter your password.",
      newPassword: "Choose a stronger password of 8 to 72 characters.",
      department: "Choose a department.",
      extension: "Enter 4 to 6 digits, and only digits.",
      wrong: "The email or the password is not correct.",
      taken: "An account already uses this email. Sign in instead.",
      unconfirmed:
        "Your account was created, but its email is not confirmed yet. Open the link in the email, then sign in.",
    },
  },
  signIn: {
    title: "Sign in",
    intro: "Use your email and password to open your training requests.",
    submit: "Sign in",
    submitting: "Signing in…",
    failed: "You could not be signed in. Wait a moment and try again.",
    noAccount: "No account yet?",
    signUp: "Sign up",
  },
  signUp: {
    title: "Sign up",
    intro: "Create your account. You use the email and password to sign in.",
    loading: "Loading the form…",
    loadFailed: {
      title: "The form could not be loaded",
      body: "Reload the page to try again.",
    },
    submit: "Create account",
    submitting: "Creating account…",
    failed: "Your account was not created. Wait a moment and try again.",
    hasAccount: "Already have an account?",
    signIn: "Sign in",
  },
  profile: {
    title: "Profile",
    intro: "Your name and department appear on the courses you request.",
    loading: "Loading your profile…",
    loadFailed: {
      title: "Your profile could not be loaded",
      body: "Reload the page, or log out and sign in again.",
    },
    logOut: "Log out",
    loggingOut: "Logging out…",
    edit: {
      open: "Edit profile",
      title: "Edit profile",
      intro: "Your earlier requests show the new name and department too.",
      submit: "Save changes",
      submitting: "Saving…",
      cancel: "Cancel",
      failed:
        "Your changes were not saved. Check your connection and save again.",
    },
    remove: {
      open: "Delete account",
      title: "Delete your account?",
      intro:
        "This cannot be undone. Courses you requested stay in the list with your name and department.",
      submit: "Delete account",
      submitting: "Deleting…",
      cancel: "Keep account",
      failed: "Your account was not deleted. Wait a moment and try again.",
      wrongPassword: "Enter your current password.",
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
