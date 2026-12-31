"use client";

import { useId } from "react";
import { FileButton } from "@/components/file-button";
import { maxAttachments, type AttachmentType } from "@/data/attachments";
import type { Dictionary } from "@/dictionaries/en";
import { formatKilobytes, formatList, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { validateFiles, type FileError } from "@/lib/validate-attachments";

type AttachmentFieldProps = {
  files: File[];
  /** Only the types that are turned on. */
  types: AttachmentType[];
  error?: FileError;
  locale: Locale;
  labels: Dictionary["attachments"];
  onChange: (files: File[], error?: FileError) => void;
};

/** Files can be added one by one. A file that is not allowed is left out. */
export function AttachmentField({
  files,
  types,
  error,
  locale,
  labels,
  onChange,
}: AttachmentFieldProps) {
  const id = useId();
  const limits = types.map(({ extension, maxKb }) =>
    labels.limit
      .replace("{type}", extension.toUpperCase())
      .replace(
        "{size}",
        formatKilobytes(maxKb * 1024, labels.kilobytes, locale),
      ),
  );
  const hint = labels.hint
    .replace("{count}", formatNumber(maxAttachments, locale))
    .replace("{limits}", formatList(limits, locale));

  function add(chosen: File[]) {
    const all = [...files, ...chosen];
    const found = validateFiles(all, types);
    onChange(found ? files : all, found);
  }

  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-note`}
      className="grid min-w-0 justify-items-start gap-2"
    >
      <div>
        <p id={`${id}-label`} className="font-medium">
          {labels.title}
        </p>
        <p id={`${id}-note`} className="text-sm text-muted">
          {hint}
        </p>
      </div>
      {files.length > 0 && (
        <ul className="grid w-full gap-2">
          {files.map((file, index) => (
            <li
              key={`${index}-${file.name}`}
              className="flex items-center gap-3 rounded-lg border border-line ps-3"
            >
              <bdi className="min-w-0 wrap-anywhere">{file.name}</bdi>
              <span className="shrink-0 text-sm text-muted">
                {formatKilobytes(file.size, labels.kilobytes, locale)}
              </span>
              <button
                type="button"
                aria-label={`${labels.remove}: ${file.name}`}
                onClick={() => onChange(files.filter((item) => item !== file))}
                className="ms-auto min-h-11 shrink-0 cursor-pointer rounded-lg px-3 text-sm font-medium text-rejected hover:bg-rejected-soft"
              >
                {labels.remove}
              </button>
            </li>
          ))}
        </ul>
      )}
      <FileButton
        label={labels.choose}
        multiple
        accept={types
          .flatMap(({ extension }) =>
            extension === "jpg" ? [".jpg", ".jpeg"] : [`.${extension}`],
          )
          .join(",")}
        disabled={files.length >= maxAttachments}
        onChoose={add}
      />
      {error && (
        <p role="alert" className="text-sm text-rejected">
          {labels.errors[error]}
        </p>
      )}
    </div>
  );
}
