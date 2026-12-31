import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AuthLink } from "@/components/auth-link";
import { MaintenanceBanner } from "@/components/maintenance-banner";
import { PageHeading } from "@/components/page-heading";
import { SignInForm } from "@/components/sign-in-form";
import { SignInStatus } from "@/components/sign-in-status";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/sign-in">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { signIn, siteName } = getDictionary(lang);
  return { title: `${signIn.title} | ${siteName}` };
}

export default async function SignInPage({
  params,
}: PageProps<"/[lang]/sign-in">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  const { signIn, account, passkey } = dictionary;

  return (
    <>
      <Suspense>
        <SignInStatus locale={lang} dictionary={dictionary} />
      </Suspense>
      <Suspense>
        <MaintenanceBanner locale={lang} dictionary={dictionary} />
      </Suspense>
      <PageHeading title={signIn.title} intro={signIn.intro} />
      <SignInForm
        locale={lang}
        labels={signIn}
        account={account}
        passkey={passkey}
      />
      <AuthLink
        text={signIn.noAccount}
        href={`/${lang}/sign-up`}
        label={signIn.signUp}
      />
    </>
  );
}
