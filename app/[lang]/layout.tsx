import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { AddPopupsProvider } from "@/components/add-popups";
import { SiteHeader } from "@/components/site-header";
import { getDictionary } from "@/lib/get-dictionary";
import { directions, hasLocale, locales } from "@/lib/i18n";
import "../globals.css";

// One typeface that covers both Arabic and Latin letters.
const plex = IBM_Plex_Sans_Arabic({
  variable: "--font-plex",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  return {
    title: dictionary.siteName,
    description: dictionary.siteDescription,
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  const { add, departmentForm, employeeForm, form, currencies } = dictionary;

  return (
    <html lang={lang} dir={directions[lang]} className={`${plex.variable} has-[dialog[open]]:overflow-hidden`}>
      <body className="min-h-dvh font-sans antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
        >
          {dictionary.skipToContent}
        </a>
        <AddPopupsProvider
          locale={lang}
          labels={{ add, departmentForm, employeeForm, form, currencies }}
        >
          <SiteHeader locale={lang} dictionary={dictionary} />
          <main
            id="content"
            className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12"
          >
            {children}
          </main>
        </AddPopupsProvider>
      </body>
    </html>
  );
}
