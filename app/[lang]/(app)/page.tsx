import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { RequestBoard } from "@/components/request-board";
import { RequestButton } from "@/components/request-button";
import { RoleIntro } from "@/components/role-intro";
import { SavedNotice } from "@/components/saved-notice";
import { primaryButton } from "@/lib/button-styles";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);

  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <PageHeading
          title={dictionary.home.title}
          intro={<RoleIntro intros={dictionary.home.intro} />}
        />
        <RequestButton className={`${primaryButton} shrink-0`}>
          {dictionary.home.newRequest}
        </RequestButton>
      </div>
      <SavedNotice message={dictionary.home.saved} />
      <Suspense
        fallback={<ListMessage role="status" title={dictionary.home.loading} />}
      >
        <RequestBoard locale={lang} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
