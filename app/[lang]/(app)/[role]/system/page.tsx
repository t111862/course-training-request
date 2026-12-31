import type { Metadata } from "next";
import { Suspense } from "react";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { SystemBoard } from "@/components/system-board";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]/system">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params, "system");
  return { title: `${dictionary.system.title} | ${dictionary.siteName}` };
}

export default async function SystemPage({
  params,
}: PageProps<"/[lang]/[role]/system">) {
  const { locale, dictionary } = await openDashboard(params, "system");
  const { system } = dictionary;

  return (
    <>
      <PageHeading title={system.title} intro={system.intro} />
      <Suspense fallback={<ListMessage role="status" title={system.loading} />}>
        <SystemBoard locale={locale} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
