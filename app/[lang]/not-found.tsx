import Link from "next/link";
import { lang } from "next/root-params";
import { PageHeading } from "@/components/page-heading";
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
        className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-brand px-5 font-medium text-white"
      >
        {notFound.action}
      </Link>
    </>
  );
}
