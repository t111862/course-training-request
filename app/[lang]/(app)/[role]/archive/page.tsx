import type { Metadata } from "next";
import { Suspense } from "react";
import { ArchiveBoard } from "@/components/archive-board";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]/archive">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params, "archive");
  return { title: `${dictionary.archive.title} | ${dictionary.siteName}` };
}

export default async function ArchivePage({
  params,
}: PageProps<"/[lang]/[role]/archive">) {
  const { locale, role, dictionary } = await openDashboard(params, "archive");
  const { archive } = dictionary;

  return (
    <>
      <PageHeading title={archive.title} intro={archive.intro[role as keyof typeof archive.intro]} />
      <Suspense fallback={<ListMessage role="status" title={archive.loading} />}>
        <ArchiveBoard locale={locale} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
