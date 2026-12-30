import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ApprovalBoard } from "@/components/approval-board";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { RoleIntro } from "@/components/role-intro";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/approvals">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { approvals, siteName } = getDictionary(lang);
  return { title: `${approvals.title} | ${siteName}` };
}

export default async function ApprovalsPage({
  params,
}: PageProps<"/[lang]/approvals">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  const { approvals } = dictionary;

  return (
    <>
      <PageHeading title={approvals.title} intro={<RoleIntro intros={approvals.intro} />} />
      <Suspense
        fallback={<ListMessage role="status" title={approvals.loading} />}
      >
        <ApprovalBoard locale={lang} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
