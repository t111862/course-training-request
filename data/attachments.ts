/** The types a manager can turn on. The database has the same list. */
export const attachmentExtensions = [
  "txt",
  "pdf",
  "docx",
  "xlsx",
  "png",
  "jpg",
] as const;

export type AttachmentExtension = (typeof attachmentExtensions)[number];

/** One row of the Supabase table `attachment_types`. */
export type AttachmentType = {
  extension: AttachmentExtension;
  isEnabled: boolean;
  maxKb: number;
};

export const maxAttachments = 3;

/** The highest size a manager can set, so three files fit in one form. */
export const maxAttachmentKb = 1024;
