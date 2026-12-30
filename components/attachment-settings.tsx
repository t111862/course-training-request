"use client";

import { useState } from "react";
import { submitAttachmentTypes } from "@/app/actions";
import { FormAlert } from "@/components/form-alert";
import { controlStyles } from "@/components/form-field";
import { FormSuccess } from "@/components/form-success";
import { SubmitButton } from "@/components/submit-button";
import { attachmentExtensions, type AttachmentType } from "@/data/attachments";
import type { Dictionary } from "@/dictionaries/en";
import { useSaveForm } from "@/lib/use-save-form";
import { validateAttachmentTypes } from "@/lib/validate-attachments";

type AttachmentSettingsProps = {
  types: AttachmentType[];
  labels: Dictionary["settings"];
};

/** One row for each file type: allowed or not, and its largest size. */
export function AttachmentSettings({ types, labels }: AttachmentSettingsProps) {
  const [isSaved, setIsSaved] = useState(false);
  const { errors, saveFailed, isSaving, handleSubmit } = useSaveForm({
    fields: attachmentExtensions,
    validate: (form) => validateAttachmentTypes(form).errors,
    save: submitAttachmentTypes,
    onSaved: () => setIsSaved(true),
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={() => setIsSaved(false)}
      className="mt-8 grid max-w-2xl gap-5 rounded-xl border border-line bg-surface p-4 sm:p-6"
    >
      <div>
        <h2 className="text-lg font-semibold">{labels.filesTitle}</h2>
        <p className="text-sm text-muted">{labels.filesHint}</p>
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {types.map(({ extension, isEnabled, maxKb }) => {
          const name = extension.toUpperCase();
          const id = `size-${extension}`;
          const error = errors[extension];
          return (
            <li
              key={extension}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,9rem)] items-center gap-x-4 py-3"
            >
              <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
                <input
                  type="checkbox"
                  name={`${extension}-enabled`}
                  defaultChecked={isEnabled}
                  className="size-5 accent-brand"
                />
                <bdi>{name}</bdi>
              </label>
              <div>
                <label htmlFor={id} className="mb-1 block text-sm text-muted">
                  {labels.maxSize}
                  <span className="sr-only"> {name}</span>
                </label>
                <input
                  id={id}
                  name={extension}
                  defaultValue={maxKb}
                  inputMode="numeric"
                  autoComplete="off"
                  aria-invalid={error}
                  aria-describedby={error && `${id}-note`}
                  className={controlStyles}
                />
              </div>
              {error && (
                <p id={`${id}-note`} className="col-span-2 mt-1 text-sm text-rejected">
                  {labels.sizeError}
                </p>
              )}
            </li>
          );
        })}
      </ul>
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
