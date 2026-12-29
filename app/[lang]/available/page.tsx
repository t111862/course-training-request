import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseBoard } from "@/components/course-board";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/available">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { available, siteName } = getDictionary(lang);
  return { title: `${available.title} | ${siteName}` };
}

export default async function AvailablePage({
  params,
}: PageProps<"/[lang]/available">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  const { available } = dictionary;

  return (
    <>
      <PageHeading title={available.title} intro={available.intro} />
      <Suspense
        fallback={<ListMessage role="status" title={available.loading} />}
      >
        <CourseBoard locale={lang} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
