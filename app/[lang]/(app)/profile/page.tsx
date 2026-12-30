import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { ProfileBoard } from "@/components/profile-board";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/profile">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { profile, siteName } = getDictionary(lang);
  return { title: `${profile.title} | ${siteName}` };
}

export default async function ProfilePage({
  params,
}: PageProps<"/[lang]/profile">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  const { profile } = dictionary;

  return (
    <>
      <PageHeading title={profile.title} intro={profile.intro} />
      <Suspense fallback={<ListMessage role="status" title={profile.loading} />}>
        <ProfileBoard locale={lang} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
