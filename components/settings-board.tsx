import { io } from "next/cache";
import { AttachmentSettings } from "@/components/attachment-settings";
import { ListMessage } from "@/components/list-message";
import type { AttachmentType } from "@/data/attachments";
import type { Dictionary } from "@/dictionaries/en";
import { listAttachmentTypes } from "@/lib/attachments-db";
import { getProfile } from "@/lib/profiles-db";

type SettingsBoardProps = { dictionary: Dictionary };

/** What managers can change for everyone. */
export async function SettingsBoard({ dictionary }: SettingsBoardProps) {
  await io();

  const { denied, settings } = dictionary;
  let types: AttachmentType[];
  let isManager: boolean;
  try {
    isManager = (await getProfile())?.role === "manager";
    types = isManager ? await listAttachmentTypes() : [];
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...settings.loadFailed} />;
  }
  if (!isManager) return <ListMessage role="alert" {...denied} />;
  return <AttachmentSettings types={types} labels={settings} />;
}
