import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlockedBoard } from "@/components/blocked-board";
import { ListMessage } from "@/components/list-message";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

/** For a suspended user, during maintenance, and outside an admin's dates. */
export default async function BlockedPage({
  params,
}: PageProps<"/[lang]/blocked">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);

  return (
    <Suspense
      fallback={<ListMessage role="status" title={dictionary.blocked.loading} />}
    >
      <BlockedBoard locale={lang} dictionary={dictionary} />
    </Suspense>
  );
}
