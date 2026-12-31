import { dashboardEn, type DashboardDictionary } from "@/dictionaries/dashboard-en";
import type { FileError } from "@/lib/validate-attachments";

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

type BaseDictionary = {
  siteName: string;
  siteDescription: string;
  skipToContent: string;
  language: { label: string; en: string; ar: string };
  userBar: {
    label: string;
    department: string;
    lastLogin: string;
    firstLogin: string;
    userSince: string;
    edit: string;
    logOut: string;
    loggingOut: string;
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
    edit: { title: string; intro: string; saved: string };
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
  attachments: {
    label: string;
    download: string;
    title: string;
    /** {count} files, and the {limits} of each type. */
    hint: string;
    limit: string;
    kilobytes: string;
    choose: string;
    remove: string;
    errors: Record<FileError, string>;
  };
  settings: {
    title: string;
    intro: string;
    loading: string;
    loadFailed: { title: string; body: string };
    filesTitle: string;
    filesHint: string;
    maxSize: string;
    sizeError: string;
    submit: string;
    submitting: string;
    saved: string;
    failed: string;
  };
  account: {
    name: string;
    nameHint: string;
    email: string;
    role: string;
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
    photo: {
      title: string;
      hint: string;
      upload: string;
      change: string;
      saving: string;
      remove: string;
      saved: string;
      removed: string;
      unreadable: string;
      failed: string;
    };
    edit: {
      fixedDepartment: string;
      submit: string;
      submitting: string;
      saved: string;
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
      needed: string;
    };
  };
  remove: {
    open: string;
    title: string;
    submitting: string;
    cancel: string;
    failed: string;
  };
  filters: {
    searchLabel: string;
    searchPlaceholder: string;
    statusLabel: string;
    all: string;
  };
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
  days: PluralForms;
  results: PluralForms;
  empty: { title: string; body: string; action: string };
  notFound: { title: string; body: string; action: string };
};

/** All texts of the site. The dashboards' texts are in files of their own. */
export type Dictionary = BaseDictionary & DashboardDictionary;

export const en: Dictionary = {
  ...dashboardEn,
  siteName: "Training Requests",
  siteDescription:
    "Training requests from employees, checked by their supervisor and manager.",
  skipToContent: "Skip to content",
  language: { label: "Language", en: "English", ar: "العربية" },
  userBar: {
    label: "Your account",
    department: "Department:",
    lastLogin: "Last login:",
    firstLogin: "This is your first login",
    userSince: "User since:",
    edit: "Edit profile",
    logOut: "Log out",
    loggingOut: "Logging out…",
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
    edit: {
      title: "Edit department",
      intro: "The new name also shows on its employees and their requests.",
      saved: "Department saved:",
    },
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
    departmentHint: "Not listed? Add it first on the Departments page.",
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
  attachments: {
    label: "Files:",
    download: "Download",
    title: "Files (optional)",
    hint: "Up to {count} files: {limits}.",
    limit: "{type} up to {size}",
    kilobytes: "{size} KB",
    choose: "Add files",
    remove: "Remove",
    errors: {
      count: "You can attach at most 3 files.",
      type: "This file type is not allowed. Choose one of the types above.",
      size: "The file is too large. Choose one within the size above.",
      empty: "The file is empty. Choose another one.",
      name: "The file name is too long. Shorten it to 150 characters.",
      content: "A file's content does not match its type. Choose another one.",
    },
  },
  settings: {
    title: "Settings",
    intro: "These rules apply to everyone.",
    loading: "Loading settings…",
    loadFailed: {
      title: "The settings could not be loaded",
      body: "Reload the page to try again.",
    },
    filesTitle: "Files on requests",
    filesHint:
      "Tick the file types that can be attached, and set the largest size of each. A request can have up to 3 files. Files already sent stay.",
    maxSize: "Largest size (KB)",
    sizeError: "Enter a whole number from 1 to 1,024.",
    submit: "Save settings",
    submitting: "Saving…",
    saved: "The settings are saved.",
    failed:
      "The settings were not saved. Check your connection and save again.",
  },
  account: {
    name: "Name",
    nameHint: "Use a made-up name.",
    email: "Email",
    role: "Role",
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
    title: "Edit profile",
    intro:
      "Your name and department appear on the courses you request, earlier ones too.",
    loading: "Loading your profile…",
    loadFailed: {
      title: "Your profile could not be loaded",
      body: "Reload the page, or log out and sign in again.",
    },
    photo: {
      title: "Profile photo",
      hint: "Only you, your supervisor, the manager and the admins can see it. The middle of the picture is used.",
      upload: "Upload photo",
      change: "Change photo",
      saving: "Saving…",
      remove: "Remove photo",
      saved: "Your photo is saved.",
      removed: "Your photo is removed.",
      unreadable: "This picture could not be read. Choose a JPG or PNG picture.",
      failed: "The photo was not saved. Check your connection and try again.",
    },
    edit: {
      fixedDepartment:
        "You supervise this department, so you cannot change it here.",
      submit: "Save changes",
      submitting: "Saving…",
      saved: "Your changes are saved.",
      failed:
        "Your changes were not saved. Check your connection and save again.",
    },
    remove: {
      open: "Delete account",
      title: "Delete your account?",
      intro:
        "This cannot be undone. Courses you requested stay in the list with your name, department and files.",
      submit: "Delete account",
      submitting: "Deleting…",
      cancel: "Keep account",
      failed: "Your account was not deleted. Wait a moment and try again.",
      wrongPassword: "Enter your current password.",
      needed:
        "The Manager and the last permanent Admin are needed, so these accounts cannot be deleted.",
    },
  },
  remove: {
    open: "Delete",
    title: "Delete “{name}”?",
    submitting: "Deleting…",
    cancel: "Keep it",
    failed: "It was not deleted. Reload the page and try again.",
  },
  filters: {
    searchLabel: "Search requests",
    searchPlaceholder: "Course, employee, ID or department",
    statusLabel: "Filter by status",
    all: "All",
  },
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
