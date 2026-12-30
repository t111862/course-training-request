import Link from "next/link";
import { Suspense } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { RoleNav } from "@/components/role-nav";
import { SiteNav } from "@/components/site-nav";
import { UserBar, UserBarPlaceholder } from "@/components/user-bar";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type SiteHeaderProps = {
  locale: Locale;
  dictionary: Dictionary;
  /** The user's details and the menu are hidden until the user signs in. */
  showNav?: boolean;
};

/** Always stays at the top of the screen. */
export function SiteHeader({
  locale,
  dictionary,
  showNav = false,
}: SiteHeaderProps) {
  const nav = {
    locale,
    labels: dictionary.nav,
    addLabels: dictionary.add,
  };

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      {showNav && (
        <div className="bg-brand text-white">
          <Suspense fallback={<UserBarPlaceholder />}>
            <UserBar locale={locale} labels={dictionary.userBar} />
          </Suspense>
        </div>
      )}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1 max-sm:gap-y-0 lg:py-2 sm:px-6">
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-11 max-sm:min-h-9 items-center font-semibold text-brand"
        >
          {dictionary.siteName}
        </Link>
        {showNav && (
          <Suspense fallback={<SiteNav {...nav} />}>
            <RoleNav {...nav} />
          </Suspense>
        )}
        <LanguageSwitcher locale={locale} labels={dictionary.language} />
      </div>
    </header>
  );
}
