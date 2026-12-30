"use client";

import { useRef, useState } from "react";
import { saveProfile } from "@/app/account-actions";
import { FormAlert } from "@/components/form-alert";
import { Modal } from "@/components/modal";
import {
  DepartmentAndExtensionFields,
  NameField,
} from "@/components/profile-fields";
import { SubmitButton } from "@/components/submit-button";
import type { Department } from "@/data/employees";
import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton, secondaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import { useSaveForm } from "@/lib/use-save-form";
import { profileFields, validateProfile } from "@/lib/validate-account";

type EditProfileProps = {
  profile: Profile;
  departments: Department[];
  locale: Locale;
  labels: Dictionary["profile"]["edit"];
  account: Dictionary["account"];
  closeLabel: string;
};

/** The Edit button and its popup. The email and the password cannot be changed here. */
export function EditProfile({ closeLabel, ...props }: EditProfileProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { labels } = props;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={primaryButton}
      >
        {labels.open}
      </button>
      {isOpen && (
        <Modal
          ref={dialog}
          title={labels.title}
          intro={labels.intro}
          closeLabel={closeLabel}
          onClose={() => setIsOpen(false)}
        >
          <EditProfileForm {...props} onClose={() => dialog.current?.close()} />
        </Modal>
      )}
    </>
  );
}

type EditProfileFormProps = Omit<EditProfileProps, "closeLabel"> & {
  onClose: () => void;
};

function EditProfileForm({
  profile,
  departments,
  locale,
  labels,
  account,
  onClose,
}: EditProfileFormProps) {
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm({
    fields: profileFields,
    validate: (form) => validateProfile(form).errors,
    save: saveProfile,
    onSaved: onClose,
  });

  // The department decides which employees a supervisor sees, so it stays.
  const keepsDepartment = profile.role === "supervisor";

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <NameField labels={account} errors={errors} profile={profile} />
      <DepartmentAndExtensionFields
        locale={locale}
        labels={account}
        errors={errors}
        departments={keepsDepartment ? [profile.department] : departments}
        departmentHint={keepsDepartment ? labels.fixedDepartment : undefined}
        profile={profile}
      />
      {saveFailed && <FormAlert message={labels.failed} />}
      <div className="flex flex-col gap-3 sm:flex-row">
        <SubmitButton
          isSaving={isSaving}
          label={labels.submit}
          savingLabel={labels.submitting}
        />
        <button type="button" onClick={onClose} className={secondaryButton}>
          {labels.cancel}
        </button>
      </div>
    </form>
  );
}
