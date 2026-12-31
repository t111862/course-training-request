import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseBoard } from "@/components/course-board";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { canManage } from "@/data/profile";
import { openDashboard } from "@/lib/open-dashboard";

// Every dashboard has its own prepared pages, so there is no shared one to check.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[role]/courses">): Promise<Metadata> {
  const { dictionary } = await openDashboard(params, "courses");
  return { title: `${dictionary.courses.title} | ${dictionary.siteName}` };
}

export default async function CoursePage({
  params,
}: PageProps<"/[lang]/[role]/courses">) {
  const { locale, role, dictionary } = await openDashboard(params, "courses");
  const { courses } = dictionary;

  return (
    <>
      <PageHeading title={courses.title} intro={courses.intro[canManage(role) ? "manage" : "request"]} />
      <Suspense fallback={<ListMessage role="status" title={courses.loading} />}>
        <CourseBoard locale={locale} role={role} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
