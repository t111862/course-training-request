"use client";

import { useState } from "react";
import { saveProfile } from "@/app/account-actions";
import { FormAlert } from "@/components/form-alert";
import { FormSuccess } from "@/components/form-success";
import {
  DepartmentAndExtensionFields,
  NameField,
} from "@/components/profile-fields";
import { SubmitButton } from "@/components/submit-button";
import type { Department } from "@/data/employees";
import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import { useSaveForm } from "@/lib/use-save-form";
import { profileFields, validateProfile } from "@/lib/validate-account";

type EditProfileProps = {
  profile: Profile;
  departments: Department[];
  locale: Locale;
  labels: Dictionary["profile"]["edit"];
  account: Dictionary["account"];
};

/** The email and the password cannot be changed here. */
export function EditProfile({
  profile,
  departments,
  locale,
  labels,
  account,
}: EditProfileProps) {
  const [isSaved, setIsSaved] = useState(false);
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm({
    fields: profileFields,
    validate: (form) => validateProfile(form).errors,
    save: saveProfile,
    onSaved: () => setIsSaved(true),
  });

  // An archived department is not in the list of open ones.
  const choices = departments.some(({ en }) => en === profile.department.en)
    ? departments
    : [profile.department, ...departments];
  // The department decides which employees a supervisor sees, so it stays.
  const keepsDepartment = profile.role === "supervisor";

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={() => setIsSaved(false)}
      className="grid gap-5 rounded-xl border border-line bg-surface p-4 sm:p-6"
    >
      <NameField labels={account} errors={errors} profile={profile} />
      <DepartmentAndExtensionFields
        locale={locale}
        labels={account}
        errors={errors}
        departments={keepsDepartment ? [profile.department] : choices}
        departmentHint={keepsDepartment ? labels.fixedDepartment : undefined}
        profile={profile}
      />
      {saveFailed && <FormAlert message={labels.failed} />}
      {isSaved && <FormSuccess>{labels.saved}</FormSuccess>}
      <div className="grid sm:justify-start">
        <SubmitButton
          isSaving={isSaving}
          label={labels.submit}
          savingLabel={labels.submitting}
        />
      </div>
    </form>
  );
}
