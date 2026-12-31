import type { Metadata } from "next";
import { Suspense } from "react";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { RequestBoard } from "@/components/request-board";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params, "requests");
  return { title: `${dictionary.requests.title} | ${dictionary.siteName}` };
}

export default async function RequestPage({
  params,
}: PageProps<"/[lang]/[role]">) {
  const { locale, role, dictionary } = await openDashboard(params, "requests");
  const { requests } = dictionary;

  return (
    <>
      <PageHeading title={requests.title} intro={requests.intro[role]} />
      <Suspense fallback={<ListMessage role="status" title={requests.loading} />}>
        <RequestBoard locale={locale} role={role} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
