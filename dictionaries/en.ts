import type { Role } from "@/data/profile";
import type { Currency } from "@/data/requests";
import type { FileError } from "@/lib/validate-attachments";

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

export type Dictionary = {
  siteName: string;
  siteDescription: string;
  skipToContent: string;
  language: { label: string; en: string; ar: string };
  nav: {
    label: string;
    requested: string;
    available: string;
    approvals: string;
    departments: string;
    settings: string;
  };
  userBar: {
    label: string;
    department: string;
    lastLogin: string;
    userSince: string;
    edit: string;
    logOut: string;
    loggingOut: string;
  };
  home: {
    title: string;
    intro: Record<Role, string>;
    empty: { title: string; body: string };
    newRequest: string;
    saved: string;
    loading: string;
    loadFailed: { title: string; body: string };
  };
  available: {
    title: string;
    intro: string;
    request: string;
    edit: string;
    deleteIntro: string;
    audience: string;
    everyone: string;
    loading: string;
    loadFailed: { title: string; body: string };
    empty: { title: string; body: string };
  };
  add: {
    menu: string;
    course: string;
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
    };
  };
  roles: Record<Role, string>;
  denied: { title: string; body: string };
  decision: { approve: string; reject: string; failed: string };
  remove: {
    open: string;
    title: string;
    submitting: string;
    cancel: string;
    failed: string;
  };
  approvals: {
    title: string;
    intro: Record<Role, string>;
    loading: string;
    loadFailed: { title: string; body: string };
    empty: Record<"supervisor" | "manager", { title: string; body: string }>;
    newCourse: string;
    editedCourse: string;
    sentBy: string;
    before: string;
  };
  departments: {
    title: string;
    intro: string;
    loading: string;
    loadFailed: { title: string; body: string };
    empty: { title: string; body: string };
    edit: string;
    deleteIntro: string;
    inUse: string;
  };
  courseForm: {
    title: string;
    editTitle: string;
    titleEn: string;
    titleAr: string;
    submitting: string;
    saveFailed: string;
    supervisor: { intro: string; submit: string; saved: string };
    manager: { intro: string; submit: string; saved: string };
    errors: { titleEn: string; titleAr: string; waiting: string };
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
    approvals: "Approvals",
    departments: "Departments",
    settings: "Settings",
  },
  userBar: {
    label: "Your account",
    department: "Department:",
    lastLogin: "Last login:",
    userSince: "User since:",
    edit: "Edit profile",
    logOut: "Log out",
    loggingOut: "Logging out…",
  },
  home: {
    title: "Requested courses",
    intro: {
      employee: "The courses you have requested, newest first.",
      supervisor:
        "Your own requests and those of your department's employees, newest first.",
      manager: "Every course that has been requested, newest first.",
    },
    empty: {
      title: "No requests yet",
      body: "Choose New request to ask for a course.",
    },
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
    edit: "Edit",
    deleteIntro:
      "This cannot be undone. Requests that were already sent for it stay in the list.",
    audience: "For:",
    everyone: "All departments",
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
    course: "Add course",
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
    intro: "Fill in the training details and send them for approval.",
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
      hint: "Only you, your supervisor and the managers can see it. The middle of the picture is used.",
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
    },
  },
  roles: {
    employee: "Employee",
    supervisor: "Supervisor",
    manager: "Manager",
  },
  denied: {
    title: "You cannot open this page",
    body: "It is not part of your role.",
  },
  decision: {
    approve: "Approve",
    reject: "Reject",
    failed: "The decision was not saved. Reload the page and try again.",
  },
  remove: {
    open: "Delete",
    title: "Delete “{name}”?",
    submitting: "Deleting…",
    cancel: "Keep it",
    failed: "It was not deleted. Reload the page and try again.",
  },
  approvals: {
    title: "Course approvals",
    intro: {
      employee: "New courses and edits that wait for a manager.",
      supervisor: "The courses and edits you sent to the manager.",
      manager: "New courses and edits that supervisors sent to you.",
    },
    loading: "Loading approvals…",
    loadFailed: {
      title: "The approvals could not be loaded",
      body: "Reload the page to try again.",
    },
    empty: {
      supervisor: {
        title: "You have not sent any courses yet",
        body: "Choose Add, then Add course, or edit an available course.",
      },
      manager: {
        title: "Nothing to approve",
        body: "Courses that supervisors send appear here.",
      },
    },
    newCourse: "New course",
    editedCourse: "Edited course",
    sentBy: "Sent by",
    before: "Now:",
  },
  departments: {
    title: "Departments",
    intro: "Every department that employees and courses can belong to.",
    loading: "Loading departments…",
    loadFailed: {
      title: "The departments could not be loaded",
      body: "Reload the page to try again.",
    },
    empty: {
      title: "No departments yet",
      body: "Choose Add, then Add department.",
    },
    edit: "Edit",
    deleteIntro: "This cannot be undone.",
    inUse:
      "This department still has employees or courses, so it cannot be deleted.",
  },
  courseForm: {
    title: "New course",
    editTitle: "Edit course",
    titleEn: "Name in English",
    titleAr: "Name in Arabic",
    submitting: "Saving…",
    saveFailed:
      "The course was not saved. Check your connection and save again.",
    supervisor: {
      intro:
        "The manager checks it first. A new course is for your department only.",
      submit: "Send for approval",
      saved: "Sent to the manager. You can follow it under Approvals.",
    },
    manager: {
      intro: "The available courses change as soon as you save.",
      submit: "Save course",
      saved: "Course saved.",
    },
    errors: {
      titleEn: "Enter the name in English letters.",
      titleAr: "Enter the name in Arabic letters.",
      waiting:
        "Another edit to this course is still waiting for the manager.",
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
