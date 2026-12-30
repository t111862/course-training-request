import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DepartmentBoard } from "@/components/department-board";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/departments">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { departments, siteName } = getDictionary(lang);
  return { title: `${departments.title} | ${siteName}` };
}

export default async function DepartmentsPage({
  params,
}: PageProps<"/[lang]/departments">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  const { departments } = dictionary;

  return (
    <>
      <PageHeading title={departments.title} intro={departments.intro} />
      <Suspense
        fallback={<ListMessage role="status" title={departments.loading} />}
      >
        <DepartmentBoard locale={lang} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
