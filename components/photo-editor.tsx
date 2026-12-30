"use client";

import { useState, useTransition } from "react";
import { deletePhoto, savePhoto } from "@/app/account-actions";
import { Avatar } from "@/components/avatar";
import { FileButton } from "@/components/file-button";
import { FormAlert } from "@/components/form-alert";
import { FormSuccess } from "@/components/form-success";
import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { dangerButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";
import { preparePhoto } from "@/lib/photo";

type PhotoEditorProps = {
  profile: Profile;
  locale: Locale;
  labels: Dictionary["profile"]["photo"];
};

type Message = "saved" | "removed" | "unreadable" | "failed";

/** The photo is saved as soon as it is chosen. */
export function PhotoEditor({ profile, locale, labels }: PhotoEditorProps) {
  const [message, setMessage] = useState<Message | null>(null);
  const [isSaving, startSaving] = useTransition();

  function run(change: () => Promise<Message>) {
    if (isSaving) return;
    setMessage(null);
    startSaving(async () => {
      // The server may not be reached.
      setMessage(await change().catch(() => "failed" as const));
    });
  }

  const upload = (file: File) =>
    run(async () => {
      const photo = await preparePhoto(file).catch(() => null);
      if (!photo) return "unreadable";
      const form = new FormData();
      form.set("photo", photo, "photo.jpg");
      return (await savePhoto(form)) === "done" ? "saved" : "failed";
    });

  const remove = () =>
    run(async () => ((await deletePhoto()) === "done" ? "removed" : "failed"));

  return (
    <section
      aria-labelledby="photo-title"
      className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-6"
    >
      <Avatar
        name={profile.displayName[locale]}
        photo={profile.photo}
        locale={locale}
        size="large"
      />
      <div className="grid min-w-0 flex-1 gap-3">
        <div>
          <h2 id="photo-title" className="font-semibold">
            {labels.title}
          </h2>
          <p className="text-sm text-muted">{labels.hint}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <FileButton
            label={
              isSaving
                ? labels.saving
                : profile.photo
                  ? labels.change
                  : labels.upload
            }
            accept="image/*"
            disabled={isSaving}
            onChoose={([file]) => file && upload(file)}
          />
          {profile.photo && (
            <button
              type="button"
              aria-disabled={isSaving}
              onClick={remove}
              className={`${dangerButton} aria-disabled:cursor-wait aria-disabled:opacity-70`}
            >
              {labels.remove}
            </button>
          )}
        </div>
        {(message === "saved" || message === "removed") && (
          <FormSuccess>{labels[message]}</FormSuccess>
        )}
        {(message === "unreadable" || message === "failed") && (
          <FormAlert message={labels[message]} />
        )}
      </div>
    </section>
  );
}
