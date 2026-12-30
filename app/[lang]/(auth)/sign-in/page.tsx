import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthLink } from "@/components/auth-link";
import { PageHeading } from "@/components/page-heading";
import { SignInForm } from "@/components/sign-in-form";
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
  const { signIn, account } = getDictionary(lang);

  return (
    <>
      <PageHeading title={signIn.title} intro={signIn.intro} />
      <SignInForm locale={lang} labels={signIn} account={account} />
      <AuthLink
        text={signIn.noAccount}
        href={`/${lang}/sign-up`}
        label={signIn.signUp}
      />
    </>
  );
}
