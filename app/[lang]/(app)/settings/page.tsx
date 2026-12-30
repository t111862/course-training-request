import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SettingsBoard } from "@/components/settings-board";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/settings">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { settings, siteName } = getDictionary(lang);
  return { title: `${settings.title} | ${siteName}` };
}

export default async function SettingsPage({
  params,
}: PageProps<"/[lang]/settings">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  const { settings } = dictionary;

  return (
    <>
      <PageHeading title={settings.title} intro={settings.intro} />
      <Suspense
        fallback={<ListMessage role="status" title={settings.loading} />}
      >
        <SettingsBoard dictionary={dictionary} />
      </Suspense>
    </>
  );
}
