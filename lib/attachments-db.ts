import "server-only";
import {
  attachmentExtensions,
  type AttachmentExtension,
  type AttachmentType,
} from "@/data/attachments";
import { getSupabase } from "@/lib/supabase";
import { readExtension } from "@/lib/validate-attachments";

const bucket = "request-files";

const contentTypes: Record<AttachmentExtension, string> = {
  txt: "text/plain",
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  png: "image/png",
  jpg: "image/jpeg",
};

/** In the bucket, but not yet part of a request. */
export type UploadedFile = { name: string; path: string };

type TypeRecord = {
  extension: AttachmentExtension;
  is_enabled: boolean;
  max_kb: number;
};

/** What the manager allows, always in the same order. */
export async function listAttachmentTypes(): Promise<AttachmentType[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("attachment_types")
    .select("extension, is_enabled, max_kb")
    .overrideTypes<TypeRecord[], { merge: false }>();
  if (error) throw new Error(`Could not load the file types: ${error.message}`);
  const order = (type: AttachmentType) =>
    attachmentExtensions.indexOf(type.extension);
  return data
    .map((record) => ({
      extension: record.extension,
      isEnabled: record.is_enabled,
      maxKb: record.max_kb,
    }))
    .sort((a, b) => order(a) - order(b));
}

/** Managers only. All types are saved together, or none. */
export async function saveAttachmentTypes(types: AttachmentType[]) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("attachment_types").upsert(
    types.map(({ extension, isEnabled, maxKb }) => ({
      extension,
      is_enabled: isEnabled,
      max_kb: maxKb,
    })),
  );
  if (error) throw new Error(`Could not save the file types: ${error.message}`);
}

/** Uploads all files, or removes the ones that arrived and throws. */
export async function uploadFiles(
  files: File[],
  employeeId: number,
): Promise<UploadedFile[]> {
  const supabase = await getSupabase();
  const results = await Promise.all(
    files.map(async (file) => {
      const path = `${employeeId}/${crypto.randomUUID()}`;
      const extension = readExtension(file.name) ?? "txt";
      const { error } = await supabase.storage
        .from(bucket)
        .upload(path, await file.arrayBuffer(), {
          contentType: contentTypes[extension],
        });
      return { name: file.name, path, error };
    }),
  );
  const uploaded = results
    .filter((result) => !result.error)
    .map(({ name, path }) => ({ name, path }));
  const failed = results.find((result) => result.error);
  if (failed) {
    await removeFiles(uploaded);
    throw new Error(`Could not upload a file: ${failed.error?.message}`);
  }
  return uploaded;
}

/** Cleans up after a request that was not saved. The database keeps files in use. */
export async function removeFiles(files: UploadedFile[]) {
  if (files.length === 0) return;
  const supabase = await getSupabase();
  const { error } = await supabase.storage
    .from(bucket)
    .remove(files.map((file) => file.path));
  if (error) console.error(error);
}

/** Null when the file does not exist or the user may not see it. */
export async function openFile(id: number) {
  const supabase = await getSupabase();
  const { data: record, error } = await supabase
    .from("request_attachments")
    .select("name, path")
    .eq("id", id)
    .maybeSingle<UploadedFile>();
  if (error) throw new Error(`Could not load the file: ${error.message}`);
  if (!record) return null;

  const { data } = await supabase.storage.from(bucket).download(record.path);
  const extension = readExtension(record.name);
  if (!data || !extension) return null;
  return { name: record.name, content: data, type: contentTypes[extension] };
}
