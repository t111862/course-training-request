import { io } from "next/cache";
import Form from "next/form";
import Link from "next/link";
import { ListMessage } from "@/components/list-message";
import { translateName } from "@/data/employees";
import type { LogEntry } from "@/data/notifications";
import { isRole } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { secondaryButton } from "@/lib/button-styles";
import { describe, fillText } from "@/lib/fill-text";
import { formatMoment, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { listLogEntries, logPageSize } from "@/lib/notifications-db";

type LogBoardProps = {
  locale: Locale;
  dictionary: Dictionary;
  /** The address of the Log Book. */
  path: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Every action in the system, 50 at a time. Admins only. */
export async function LogBoard({
  locale,
  dictionary,
  path,
  searchParams,
}: LogBoardProps) {
  await io();

  const { log, roles } = dictionary;
  const query = await searchParams;
  const person = String(query.person ?? "").trim().slice(0, 60);
  const page = Math.max(1, Math.trunc(Number(query.page)) || 1);
  let entries: LogEntry[];
  let total: number;
  try {
    ({ entries, total } = await listLogEntries(page, person));
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...log.loadFailed} />;
  }

  const pageCount = Math.max(1, Math.ceil(total / logPageSize));
  const pageLink = (target: number) =>
    `${path}?${new URLSearchParams({ ...(person && { person }), page: String(target) })}`;

  return (
    <>
      <Form action={path} className="mt-6 flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-72">
          <label htmlFor="log-person" className="mb-1 block text-sm font-medium">
            {log.search}
          </label>
          <input
            key={person}
            id="log-person"
            name="person"
            type="search"
            dir="auto"
            defaultValue={person}
            className="min-h-11 w-full rounded-lg border border-control bg-surface px-3 text-base"
          />
        </div>
        <button type="submit" className={secondaryButton}>
          {log.find}
        </button>
      </Form>

      {entries.length === 0 ? (
        <ListMessage role="status" {...log.empty} />
      ) : (
        <ol className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="grid gap-x-6 gap-y-1 px-4 py-3 sm:grid-cols-[11rem_12rem_minmax(0,1fr)] sm:px-5"
            >
              <time dateTime={entry.createdAt} className="text-sm text-muted">
                {formatMoment(entry.createdAt, locale, true)}
              </time>
              <p className="font-medium wrap-anywhere">
                <bdi>
                  {entry.person
                    ? translateName(entry.person)[locale]
                    : log.system}
                </bdi>
                {isRole(entry.role ?? undefined) && (
                  <span className="block text-sm font-normal text-muted">
                    {roles[entry.role as keyof typeof roles]}
                  </span>
                )}
              </p>
              <p className="wrap-anywhere">
                {describe(
                  log.actions[entry.action] ?? entry.action,
                  entry.details,
                  dictionary,
                  locale,
                )}
              </p>
            </li>
          ))}
        </ol>
      )}

      {pageCount > 1 && (
        <nav
          aria-label={log.title}
          className="mt-6 flex flex-wrap items-center justify-between gap-3"
        >
          {page > 1 ? (
            <Link href={pageLink(page - 1)} className={secondaryButton}>
              {log.newer}
            </Link>
          ) : (
            <span />
          )}
          <p className="text-sm text-muted">
            {fillText(log.page, {
              page: formatNumber(page, locale),
              pages: formatNumber(pageCount, locale),
            })}
          </p>
          {page < pageCount ? (
            <Link href={pageLink(page + 1)} className={secondaryButton}>
              {log.older}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
