import { toLatinDigits } from "@/lib/parse-number";
import { maxNameLength } from "@/lib/validate-employee";

export type Credentials = { email: string; password: string };

/** `department` is the English name, as in the departments table. */
export type ProfileDetails = {
  name: string;
  department: string;
  extension: string;
};

export type NewAccount = Credentials & ProfileDetails;

export const minPasswordLength = 8;
/** Supabase ignores anything after 72 bytes. */
const maxPasswordBytes = 72;
export const maxExtensionLength = 6;

export const signInFields = ["email", "password"] as const;
export const profileFields = ["name", "department", "extension"] as const;
/** In the order of the sign-up form. */
export const signUpFields = [
  "name",
  "email",
  "password",
  "department",
  "extension",
] as const;

/** `wrong`, `taken` and `unconfirmed` are only found by Supabase. */
export type SignInErrors = Partial<
  Record<(typeof signInFields)[number] | "wrong" | "unconfirmed", true>
>;
export type ProfileErrors = Partial<
  Record<(typeof profileFields)[number], true>
>;
export type SignUpErrors = Partial<
  Record<(typeof signUpFields)[number] | "taken" | "unconfirmed", true>
>;

function readText(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

export function isStrongEnough(password: string) {
  return (
    password.length >= minPasswordLength &&
    new TextEncoder().encode(password).length <= maxPasswordBytes
  );
}

/** Passwords are kept exactly as typed, spaces included. */
export function readPassword(form: FormData) {
  return String(form.get("password") ?? "");
}

const isEmail = (text: string) =>
  text.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

export function validateSignIn(form: FormData): {
  errors: SignInErrors;
  value: Credentials;
} {
  const value = { email: readText(form, "email"), password: readPassword(form) };
  const errors: SignInErrors = {};
  if (!isEmail(value.email)) errors.email = true;
  if (!value.password) errors.password = true;
  return { errors, value };
}

export function validateProfile(form: FormData): {
  errors: ProfileErrors;
  value: ProfileDetails;
} {
  const value = {
    name: readText(form, "name").replace(/\s+/g, " "),
    department: readText(form, "department"),
    extension: toLatinDigits(readText(form, "extension")),
  };
  const errors: ProfileErrors = {};
  if (!value.name || value.name.length > maxNameLength) errors.name = true;
  // The database refuses a department that is not in the departments table.
  if (!value.department) errors.department = true;
  if (!/^[0-9]{4,6}$/.test(value.extension)) errors.extension = true;
  return { errors, value };
}

export function validateSignUp(form: FormData): {
  errors: SignUpErrors;
  value: NewAccount;
} {
  const credentials = validateSignIn(form);
  const profile = validateProfile(form);
  const { password } = credentials.value;
  const errors: SignUpErrors = { ...profile.errors };
  if (credentials.errors.email) errors.email = true;
  if (!isStrongEnough(password)) errors.password = true;
  return { errors, value: { ...credentials.value, ...profile.value } };
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0;
