import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

/** The sign-in and sign-up pages, without the menu. */
export default async function AuthLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <>
      <SiteHeader locale={lang} dictionary={getDictionary(lang)} />
      <main
        id="content"
        className="mx-auto w-full max-w-lg px-4 py-8 sm:px-6 sm:py-12"
      >
        {children}
      </main>
    </>
  );
}
