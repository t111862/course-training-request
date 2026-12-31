import { io } from "next/cache";
import { AttachmentSettings } from "@/components/attachment-settings";
import { ListMessage } from "@/components/list-message";
import type { AttachmentType } from "@/data/attachments";
import type { Dictionary } from "@/dictionaries/en";
import { listAttachmentTypes } from "@/lib/attachments-db";

type SettingsBoardProps = { dictionary: Dictionary };

/** What the manager and the admins can change for everyone. */
export async function SettingsBoard({ dictionary }: SettingsBoardProps) {
  await io();

  const { settings } = dictionary;
  let types: AttachmentType[];
  try {
    types = await listAttachmentTypes();
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...settings.loadFailed} />;
  }
  return <AttachmentSettings types={types} labels={settings} />;
}
