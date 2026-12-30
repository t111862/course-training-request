import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { SiteNav } from "@/components/site-nav";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type SiteHeaderProps = {
  locale: Locale;
  dictionary: Dictionary;
  /** Hidden until the user signs in. */
  showNav?: boolean;
};

export function SiteHeader({
  locale,
  dictionary,
  showNav = false,
}: SiteHeaderProps) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-6">
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-11 items-center font-semibold text-brand"
        >
          {dictionary.siteName}
        </Link>
        {showNav && (
          <SiteNav
            locale={locale}
            labels={dictionary.nav}
            addLabels={dictionary.add}
          />
        )}
        <LanguageSwitcher locale={locale} labels={dictionary.language} />
      </div>
    </header>
  );
}
