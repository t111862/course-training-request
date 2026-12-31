import type { Metadata } from "next";
import { Suspense } from "react";
import { ListMessage } from "@/components/list-message";
import { NotificationBoard } from "@/components/notification-board";
import { PageHeading } from "@/components/page-heading";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]/notifications">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params);
  return { title: `${dictionary.notifications.title} | ${dictionary.siteName}` };
}

export default async function NotificationPage({
  params,
}: PageProps<"/[lang]/[role]/notifications">) {
  const { locale, role, dictionary } = await openDashboard(params);
  const { notifications } = dictionary;

  return (
    <>
      <PageHeading title={notifications.title} intro={notifications.intro} />
      <Suspense fallback={<ListMessage role="status" title={notifications.loading} />}>
        <NotificationBoard locale={locale} role={role} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
