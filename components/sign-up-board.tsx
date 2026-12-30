import { io } from "next/cache";
import { ListMessage } from "@/components/list-message";
import { SignUpForm } from "@/components/sign-up-form";
import type { Department } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import { listDepartments } from "@/lib/departments-db";
import type { Locale } from "@/lib/i18n";

type SignUpBoardProps = { locale: Locale; dictionary: Dictionary };

/** Loads the departments, then shows the sign-up form. */
export async function SignUpBoard({ locale, dictionary }: SignUpBoardProps) {
  await io();

  let departments: Department[];
  try {
    departments = await listDepartments();
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...dictionary.signUp.loadFailed} />;
  }
  return (
    <SignUpForm
      locale={locale}
      labels={dictionary.signUp}
      account={dictionary.account}
      departments={departments}
    />
  );
}
