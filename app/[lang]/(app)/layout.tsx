import { notFound } from "next/navigation";
import { AddPopupsProvider } from "@/components/add-popups";
import { SiteHeader } from "@/components/site-header";
import { getDictionary } from "@/lib/get-dictionary";
import { hasLocale } from "@/lib/i18n";

/** Pages for signed-in users. `proxy.ts` sends everyone else to the sign-in page. */
export default async function AppLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);
  const {
    add,
    attachments,
    courseForm,
    departmentForm,
    employeeForm,
    form,
    currencies,
  } = dictionary;

  return (
    <AddPopupsProvider
      locale={lang}
      labels={{
        add,
        attachments,
        courseForm,
        departmentForm,
        employeeForm,
        form,
        currencies,
      }}
    >
      <SiteHeader locale={lang} dictionary={dictionary} showNav />
      <main
        id="content"
        className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12"
      >
        {children}
      </main>
    </AddPopupsProvider>
  );
}
