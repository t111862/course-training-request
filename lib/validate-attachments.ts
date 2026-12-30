import {
  attachmentExtensions,
  maxAttachmentKb,
  maxAttachments,
  type AttachmentExtension,
  type AttachmentType,
} from "@/data/attachments";
import { parseNumber } from "@/lib/parse-number";

export const maxFileNameLength = 150;

export type FileError = "count" | "type" | "size" | "empty" | "name" | "content";

/** The type in the file's name, such as "txt". JPEG and JPG are the same. */
export function readExtension(name: string): AttachmentExtension | undefined {
  const typed = name.match(/\.([^.]+)$/)?.[1].toLowerCase();
  const extension = typed === "jpeg" ? "jpg" : typed;
  return attachmentExtensions.find((item) => item === extension);
}

/** Checked in the browser and again on the server. */
export function validateFiles(
  files: File[],
  types: AttachmentType[],
): FileError | undefined {
  if (files.length > maxAttachments) return "count";
  for (const file of files) {
    const extension = readExtension(file.name);
    const type = types.find(
      (item) => item.isEnabled && item.extension === extension,
    );
    if (!type) return "type";
    if (file.name.length > maxFileNameLength) return "name";
    if (file.size === 0) return "empty";
    if (file.size > type.maxKb * 1024) return "size";
  }
}

const signatures: Record<Exclude<AttachmentExtension, "txt">, number[]> = {
  pdf: [0x25, 0x50, 0x44, 0x46, 0x2d],
  docx: [0x50, 0x4b, 0x03, 0x04],
  xlsx: [0x50, 0x4b, 0x03, 0x04],
  png: [0x89, 0x50, 0x4e, 0x47],
  jpg: [0xff, 0xd8, 0xff],
};

/** True when the content fits the type, so a renamed program is refused. */
export function hasContentOf(extension: AttachmentExtension, bytes: Uint8Array) {
  // Plain text never holds an empty byte.
  if (extension === "txt") return !bytes.includes(0);
  return signatures[extension].every((byte, index) => bytes[index] === byte);
}

export type AttachmentSettingErrors = Partial<Record<AttachmentExtension, true>>;

/** Every type is sent, so the size of a type that is off is kept too. */
export function validateAttachmentTypes(form: FormData): {
  errors: AttachmentSettingErrors;
  types: AttachmentType[];
} {
  const errors: AttachmentSettingErrors = {};
  const types = attachmentExtensions.map((extension) => {
    const maxKb = parseNumber(String(form.get(extension) ?? ""));
    if (!Number.isInteger(maxKb) || maxKb < 1 || maxKb > maxAttachmentKb)
      errors[extension] = true;
    return {
      extension,
      isEnabled: form.get(`${extension}-enabled`) === "on",
      maxKb,
    };
  });
  return { errors, types };
}
