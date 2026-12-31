import {
  DepartmentAndExtensionFields,
  NameField,
} from "@/components/profile-fields";
import { TextField } from "@/components/text-field";
import type { Department } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import type { SignUpErrors } from "@/lib/validate-account";

type NewAccountFieldsProps = {
  locale: Locale;
  labels: Dictionary["account"];
  errors: SignUpErrors;
  departments: Department[];
};

/** Everything a new account needs, for the sign-up page and for a new admin. */
export function NewAccountFields({
  locale,
  labels,
  errors,
  departments,
}: NewAccountFieldsProps) {
  return (
    <>
      <NameField labels={labels} errors={errors} />
      <TextField
        name="email"
        type="email"
        dir="ltr"
        autoComplete="email"
        label={labels.email}
        error={
          errors.taken
            ? labels.errors.taken
            : errors.email && labels.errors.email
        }
      />
      <TextField
        name="password"
        type="password"
        dir="ltr"
        autoComplete="new-password"
        label={labels.password}
        hint={labels.passwordHint}
        error={errors.password && labels.errors.newPassword}
      />
      <DepartmentAndExtensionFields
        locale={locale}
        labels={labels}
        errors={errors}
        departments={departments}
      />
    </>
  );
}
