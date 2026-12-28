import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/page-heading";
import { RequestForm } from "@/components/request-form";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/new-request">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { form, siteName } = getDictionary(lang);
  return { title: `${form.title} | ${siteName}` };
}

export default async function NewRequestPage({
  params,
}: PageProps<"/[lang]/new-request">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { form, currencies } = getDictionary(lang);

  return (
    <>
      <PageHeading title={form.title} intro={form.intro} />
      <RequestForm
        locale={lang}
        labels={form}
        currencyNames={currencies}
      />
    </>
  );
}
