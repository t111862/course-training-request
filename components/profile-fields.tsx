import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import type { Department } from "@/data/employees";
import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import {
  maxExtensionLength,
  type ProfileErrors,
} from "@/lib/validate-account";
import { maxNameLength } from "@/lib/validate-employee";

type FieldProps = {
  labels: Dictionary["account"];
  errors: ProfileErrors;
  /** Fills in the field when the profile is edited. */
  profile?: Pick<Profile, "name" | "department" | "extension">;
};

type DepartmentFieldsProps = FieldProps & {
  locale: Locale;
  /** Only departments that are saved in the database. */
  departments: Department[];
  departmentHint?: string;
};

export function NameField({ labels, errors, profile }: FieldProps) {
  return (
    <TextField
      name="name"
      maxLength={maxNameLength}
      autoComplete="name"
      dir="auto"
      defaultValue={profile?.name}
      label={labels.name}
      hint={labels.nameHint}
      error={errors.name && labels.errors.name}
    />
  );
}

export function DepartmentAndExtensionFields({
  locale,
  labels,
  errors,
  departments,
  departmentHint,
  profile,
}: DepartmentFieldsProps) {
  return (
    <>
      <SelectField
        name="department"
        defaultValue={profile?.department.en ?? ""}
        label={labels.department}
        placeholder={labels.departmentPlaceholder}
        options={departments.map((item) => ({
          value: item.en,
          label: item[locale],
        }))}
        hint={departmentHint}
        error={errors.department && labels.errors.department}
      />
      <TextField
        name="extension"
        inputMode="numeric"
        maxLength={maxExtensionLength}
        autoComplete="off"
        defaultValue={profile?.extension}
        label={labels.extension}
        hint={labels.extensionHint}
        error={errors.extension && labels.errors.extension}
      />
    </>
  );
}
