import type { Metadata } from "next";
import { Suspense } from "react";
import { ListMessage } from "@/components/list-message";
import { LogBoard } from "@/components/log-board";
import { PageHeading } from "@/components/page-heading";
import { pagePath } from "@/data/navigation";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]/log">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params, "log");
  return { title: `${dictionary.log.title} | ${dictionary.siteName}` };
}

export default async function LogPage({
  params,
  searchParams,
}: PageProps<"/[lang]/[role]/log">) {
  const { locale, role, dictionary } = await openDashboard(params, "log");
  const { log } = dictionary;

  return (
    <>
      <PageHeading title={log.title} intro={log.intro} />
      <Suspense fallback={<ListMessage role="status" title={log.loading} />}>
        <LogBoard locale={locale} dictionary={dictionary} path={pagePath(locale, role, "log")} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
