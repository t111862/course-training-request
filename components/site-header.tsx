import Link from "next/link";
import { Suspense } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ModeSwitch } from "@/components/mode-switch";
import { SiteNav } from "@/components/site-nav";
import { UserBar, UserBarPlaceholder } from "@/components/user-bar";
import type { Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type SiteHeaderProps = {
  locale: Locale;
  dictionary: Dictionary;
  /** The dashboard. Without one, the user is not signed in yet. */
  role?: Role;
};

/** Always stays at the top of the screen. */
export function SiteHeader({ locale, dictionary, role }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      {role && (
        <div className="bg-fill text-white">
          <Suspense fallback={<UserBarPlaceholder />}>
            <UserBar locale={locale} role={role} dictionary={dictionary} />
          </Suspense>
        </div>
      )}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 px-4 py-1 sm:px-6 xl:py-2">
        <Link
          href={role ? `/${locale}/${role}` : `/${locale}`}
          className="me-auto inline-flex min-h-11 items-center font-semibold text-brand xl:me-0"
        >
          {role ? dictionary.dashboards[role] : dictionary.siteName}
        </Link>
        {role && <SiteNav locale={locale} role={role} labels={dictionary.nav} />}
        <div className="flex flex-wrap items-center gap-x-2 max-sm:gap-x-1 xl:ms-auto">
          {role && <ModeSwitch role={role} labels={dictionary.mode} />}
          <LanguageSwitcher locale={locale} labels={dictionary.language} />
        </div>
      </div>
    </header>
  );
}
