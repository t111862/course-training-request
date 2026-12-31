import type { Metadata } from "next";
import { Suspense } from "react";
import { DepartmentBoard } from "@/components/department-board";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]/departments">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params, "departments");
  return { title: `${dictionary.departments.title} | ${dictionary.siteName}` };
}

export default async function DepartmentPage({
  params,
}: PageProps<"/[lang]/[role]/departments">) {
  const { locale, dictionary } = await openDashboard(params, "departments");
  const { departments } = dictionary;

  return (
    <>
      <PageHeading title={departments.title} intro={departments.intro} />
      <Suspense fallback={<ListMessage role="status" title={departments.loading} />}>
        <DepartmentBoard locale={locale} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
