import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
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

  return (
    <html
      lang={lang}
      dir={directions[lang]}
      // The dashboard's script sets the colours before React starts.
      suppressHydrationWarning
      className={`${plex.variable} scroll-pt-60 has-[dialog[open]]:overflow-hidden xl:scroll-pt-40`}
    >
      <body className="min-h-dvh font-sans antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-30 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
        >
          {dictionary.skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
