import { io } from "next/cache";
import { ListMessage } from "@/components/list-message";
import { LogOutButton } from "@/components/log-out-button";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton } from "@/lib/button-styles";
import { fillText } from "@/lib/fill-text";
import { formatDate, formatMoment } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { getSessionState, type SessionState } from "@/lib/session";

type BlockedBoardProps = { locale: Locale; dictionary: Dictionary };

/** Explains why a signed-in user cannot open a dashboard now. */
export async function BlockedBoard({ locale, dictionary }: BlockedBoardProps) {
  await io();
  const { blocked, common, userBar } = dictionary;

  let session: SessionState;
  try {
    session = await getSessionState();
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" title={common.reload} />;
  }

  const day = (date: string | null) => date && formatDate(date, locale);
  const text =
    session.state === "suspended" || session.state === "maintenance"
      ? {
          title: blocked[session.state].title,
          body: fillText(blocked[session.state].body, {
            until: formatMoment(session.until, locale, true),
          }),
        }
      : session.state === "admin-ended"
        ? {
            title: blocked.adminEnded.title,
            body: fillText(blocked.adminEnded.body, {
              from: day(session.from),
              until: day(session.to),
            }),
          }
        : blocked.open;

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <h1 className="text-2xl font-semibold">{text.title}</h1>
      <p className="mt-2 text-muted">{text.body}</p>
      {session.state === "suspended" && (
        <p className="mt-4 rounded-lg bg-pending-soft px-4 py-3 text-pending wrap-anywhere">
          <strong className="font-semibold">{blocked.suspended.reason}</strong>{" "}
          <bdi>{session.reason}</bdi>
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        {text === blocked.open && (
          // A full load, so the dashboard starts with its own colours.
          <a href={`/${locale}`} className={primaryButton}>
            {blocked.open.action}
          </a>
        )}
        <LogOutButton locale={locale} labels={userBar} />
      </div>
    </section>
  );
}
