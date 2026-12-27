import Link from "next/link";
import { lang } from "next/root-params";
import { PageHeading } from "@/components/page-heading";
import { primaryButton } from "@/lib/button-styles";
import { getDictionary } from "@/lib/get-dictionary";
import { defaultLocale, hasLocale } from "@/lib/i18n";

export default async function NotFound() {
  const value = await lang();
  const locale = hasLocale(value) ? value : defaultLocale;
  const { notFound } = getDictionary(locale);

  return (
    <>
      <PageHeading title={notFound.title} intro={notFound.body} />
      <Link
        href={`/${locale}`}
        className={`${primaryButton} mt-6`}
      >
        {notFound.action}
      </Link>
    </>
  );
}
