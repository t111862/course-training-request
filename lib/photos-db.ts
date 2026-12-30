import "server-only";
import { getSupabase } from "@/lib/supabase";
import { setPhotoPath } from "@/lib/profiles-db";

const bucket = "profile-photos";

/** Each photo gets a new path, so a browser never shows the old one. */
export async function replacePhoto(
  photo: File,
  employeeId: number,
  oldPath: string | null,
) {
  const supabase = await getSupabase();
  const path = `${employeeId}/${crypto.randomUUID()}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, await photo.arrayBuffer(), { contentType: "image/jpeg" });
  if (error) throw new Error(`Could not upload the photo: ${error.message}`);

  try {
    await setPhotoPath(path);
  } catch (error) {
    await deletePhotoFile(path).catch(console.error);
    throw error;
  }
  // The new photo is already in use, so an old file that stays is not an error.
  if (oldPath) await deletePhotoFile(oldPath).catch(console.error);
}

export async function removePhoto(path: string) {
  await deletePhotoFile(path);
  await setPhotoPath(null);
}

export async function deletePhotoFile(path: string) {
  const supabase = await getSupabase();
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw new Error(`Could not remove the photo: ${error.message}`);
}

/** Null when there is no photo or the user may not see it. */
export async function openPhoto(path: string): Promise<Blob | null> {
  const supabase = await getSupabase();
  const { data } = await supabase.storage.from(bucket).download(path);
  return data;
}
