import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AuthLink } from "@/components/auth-link";
import { ListMessage } from "@/components/list-message";
import { PageHeading } from "@/components/page-heading";
import { SignUpBoard } from "@/components/sign-up-board";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/sign-up">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { signUp, siteName } = getDictionary(lang);
  return { title: `${signUp.title} | ${siteName}` };
}

export default async function SignUpPage({
  params,
}: PageProps<"/[lang]/sign-up">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  const { signUp } = dictionary;

  return (
    <>
      <PageHeading title={signUp.title} intro={signUp.intro} />
      <Suspense fallback={<ListMessage role="status" title={signUp.loading} />}>
        <SignUpBoard locale={lang} dictionary={dictionary} />
      </Suspense>
      <AuthLink
        text={signUp.hasAccount}
        href={`/${lang}/sign-in`}
        label={signUp.signIn}
      />
    </>
  );
}
