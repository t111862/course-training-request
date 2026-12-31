import type { Metadata } from "next";
import { Suspense } from "react";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { PeopleBoard } from "@/components/people-board";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]/people">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params, "people");
  return { title: `${dictionary.people.title} | ${dictionary.siteName}` };
}

export default async function PeoplePage({
  params,
}: PageProps<"/[lang]/[role]/people">) {
  const { locale, role, dictionary } = await openDashboard(params, "people");
  const { people } = dictionary;

  return (
    <>
      <PageHeading title={people.title} intro={people.intro[role as keyof typeof people.intro]} />
      <Suspense fallback={<ListMessage role="status" title={people.loading} />}>
        <PeopleBoard locale={locale} role={role} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
