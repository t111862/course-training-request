import { notFound } from "next/navigation";
import { PageHeading } from "@/components/page-heading";
import { RequestBrowser } from "@/components/request-browser";
import { trainingRequests } from "@/data/requests";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);

  return (
    <>
      <PageHeading title={dictionary.home.title} intro={dictionary.home.intro} />
      <RequestBrowser
        requests={trainingRequests}
        locale={lang}
        dictionary={dictionary}
      />
    </>
  );
}
