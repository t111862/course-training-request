import { io } from "next/cache";
import Link from "next/link";
import { readNotifications } from "@/app/actions";
import { ActionButton } from "@/components/action-button";
import { ListMessage } from "@/components/list-message";
import { pagePath, type PageName } from "@/data/navigation";
import type { Notification, NotificationKind } from "@/data/notifications";
import type { Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { describe } from "@/lib/fill-text";
import { formatMoment } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { listNotifications } from "@/lib/notifications-db";

type NotificationBoardProps = {
  locale: Locale;
  role: Role;
  dictionary: Dictionary;
};

/** Where each kind leads. The others are about requests. */
const pageOf: Partial<Record<NotificationKind, PageName | "profile">> = {
  course_new: "courses",
  account_new: "people",
  role_changed: "profile",
  department_archived: "profile",
  password_reset: "profile",
};

/** The user's duties and news, newest first. */
export async function NotificationBoard({
  locale,
  role,
  dictionary,
}: NotificationBoardProps) {
  await io();

  const { common, notifications: labels } = dictionary;
  let notifications: Notification[];
  try {
    notifications = await listNotifications();
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...labels.loadFailed} />;
  }
  if (notifications.length === 0) {
    return <ListMessage role="status" {...labels.empty} />;
  }

  return (
    <>
      {notifications.some(({ isRead }) => !isRead) && (
        <div className="mt-6">
          <ActionButton
            label={labels.markRead}
            savingLabel={common.saving}
            failed={common.failed}
            run={readNotifications}
          />
        </div>
      )}
      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {notifications.map(({ id, kind, details, createdAt, isRead }) => {
          const page = pageOf[kind] ?? "requests";
          return (
            <li key={id}>
              <Link
                href={
                  page === "profile"
                    ? `/${locale}/${role}/profile`
                    : pagePath(locale, role, page)
                }
                className={`block px-4 py-3 -outline-offset-2 hover:bg-page sm:px-5 ${isRead ? "" : "bg-brand-soft"}`}
              >
                <span className={`wrap-anywhere ${isRead ? "" : "font-medium"}`}>
                  {describe(labels.kinds[kind], details, dictionary, locale)}
                </span>
                <span className="mt-0.5 flex items-center gap-2 text-sm text-muted">
                  <time dateTime={createdAt}>
                    {formatMoment(createdAt, locale, true)}
                  </time>
                  {!isRead && (
                    <span className="font-medium text-brand">
                      {labels.unread}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
