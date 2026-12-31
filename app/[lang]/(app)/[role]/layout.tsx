import { Suspense } from "react";
import { DashboardTheme } from "@/components/dashboard-theme";
import { MaintenanceBanner } from "@/components/maintenance-banner";
import { SessionWatch } from "@/components/session-watch";
import { SiteHeader } from "@/components/site-header";
import { roles } from "@/data/profile";
import { openDashboard } from "@/lib/open-dashboard";

export function generateStaticParams() {
  return roles.map((role) => ({ role }));
}

/**
 * One dashboard for each role, such as `/en/manager`.
 * `proxy.ts` sends every user to their own.
 */
export default async function DashboardLayout({
  children,
  params,
}: LayoutProps<"/[lang]/[role]">) {
  const { locale, role, dictionary } = await openDashboard(params);

  return (
    <>
      <DashboardTheme role={role} />
      <SiteHeader locale={locale} dictionary={dictionary} role={role} />
      <main
        id="content"
        className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12"
      >
        <Suspense>
          <MaintenanceBanner locale={locale} dictionary={dictionary} />
        </Suspense>
        {children}
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-sm text-muted sm:px-6">
        {dictionary.siteName} · {dictionary.version}
      </footer>
      <Suspense>
        <SessionWatch locale={locale} dictionary={dictionary} />
      </Suspense>
    </>
  );
}
