import type { Metadata } from "next";
import { Suspense } from "react";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { SettingsBoard } from "@/components/settings-board";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]/settings">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params, "settings");
  return { title: `${dictionary.settings.title} | ${dictionary.siteName}` };
}

export default async function SettingsPage({
  params,
}: PageProps<"/[lang]/[role]/settings">) {
  const { dictionary } = await openDashboard(params, "settings");
  const { settings } = dictionary;

  return (
    <>
      <PageHeading title={settings.title} intro={settings.intro} />
      <Suspense fallback={<ListMessage role="status" title={settings.loading} />}>
        <SettingsBoard dictionary={dictionary} />
      </Suspense>
    </>
  );
}
