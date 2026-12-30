import type { Attachment } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { formatKilobytes } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type AttachmentListProps = {
  attachments: Attachment[];
  locale: Locale;
  labels: Dictionary["attachments"];
};

/** The files of a request. Choosing one downloads it. */
export function AttachmentList({
  attachments,
  locale,
  labels,
}: AttachmentListProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted">{labels.label}</span>
      <ul className="flex min-w-0 flex-wrap gap-2">
        {attachments.map(({ id, name, bytes }) => (
          <li key={id} className="min-w-0">
            <a
              href={`/${locale}/files/${id}`}
              download={name}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 text-brand hover:border-brand"
            >
              <span className="sr-only">{labels.download}</span>
              <bdi className="wrap-anywhere">{name}</bdi>
              <span className="shrink-0 text-muted">
                {formatKilobytes(bytes, labels.kilobytes, locale)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
