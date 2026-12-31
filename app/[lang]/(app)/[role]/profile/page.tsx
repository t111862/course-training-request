import type { Metadata } from "next";
import { Suspense } from "react";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { ProfileBoard } from "@/components/profile-board";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]/profile">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params);
  return { title: `${dictionary.profile.title} | ${dictionary.siteName}` };
}

export default async function ProfilePage({
  params,
}: PageProps<"/[lang]/[role]/profile">) {
  const { locale, dictionary } = await openDashboard(params);
  const { profile } = dictionary;

  return (
    <>
      <PageHeading title={profile.title} intro={profile.intro} />
      <Suspense fallback={<ListMessage role="status" title={profile.loading} />}>
        <ProfileBoard locale={locale} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
