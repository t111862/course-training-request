import { io } from "next/cache";
import type { ReactNode } from "react";
import { endMaintenance, endSuspension } from "@/app/admin-actions";
import { ActionButton } from "@/components/action-button";
import { DurationForm } from "@/components/duration-form";
import { ListMessage } from "@/components/list-message";
import type { Account } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { listAccounts } from "@/lib/accounts-db";
import { fillText } from "@/lib/fill-text";
import { formatMoment } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { getMaintenanceEnd } from "@/lib/session";

type SystemBoardProps = { locale: Locale; dictionary: Dictionary };

/** Maintenance Mode and the manager's suspension. Admins only. */
export async function SystemBoard({ locale, dictionary }: SystemBoardProps) {
  await io();

  const { common, system } = dictionary;
  let maintenanceEnd: string | null;
  let manager: Account | undefined;
  try {
    const [end, accounts] = await Promise.all([
      getMaintenanceEnd(),
      listAccounts(),
    ]);
    maintenanceEnd = end;
    manager = accounts.find(({ role }) => role === "manager");
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...system.loadFailed} />;
  }

  const { maintenance, suspension } = system;
  const suspended = manager?.suspension;
  const buttonLabels = { savingLabel: common.saving, failed: common.failed };
  return (
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
      <SystemCard
        title={maintenance.title}
        hint={maintenance.hint}
        isActive={maintenanceEnd !== null}
        status={
          maintenanceEnd
            ? fillText(maintenance.on, {
                until: formatMoment(maintenanceEnd, locale, true),
              })
            : maintenance.off
        }
      >
        {maintenanceEnd ? (
          <ActionButton
            label={maintenance.stop}
            run={endMaintenance}
            {...buttonLabels}
          />
        ) : (
          <DurationForm kind="maintenance" dictionary={dictionary} />
        )}
      </SystemCard>

      <SystemCard
        title={suspension.title}
        hint={suspension.hint}
        isActive={Boolean(suspended)}
        status={
          !manager
            ? suspension.noManager
            : suspended
              ? fillText(suspension.on, {
                  name: manager.name[locale],
                  until: formatMoment(suspended.until, locale, true),
                })
              : fillText(suspension.active, { name: manager.name[locale] })
        }
      >
        {suspended ? (
          <>
            <p className="wrap-anywhere">
              <span className="text-muted">{suspension.reason}:</span>{" "}
              <bdi>{suspended.reason}</bdi>
            </p>
            <ActionButton
              label={suspension.stop}
              run={endSuspension}
              {...buttonLabels}
            />
          </>
        ) : (
          manager && <DurationForm kind="suspension" dictionary={dictionary} />
        )}
      </SystemCard>
    </div>
  );
}

type SystemCardProps = {
  title: string;
  hint: string;
  status: string;
  isActive: boolean;
  children: ReactNode;
};

function SystemCard({
  title,
  hint,
  status,
  isActive,
  children,
}: SystemCardProps) {
  return (
    <section className="grid gap-4 rounded-xl border border-line bg-surface p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-1 text-muted">{hint}</p>
      </div>
      <p
        role="status"
        className={`rounded-lg px-4 py-3 font-medium wrap-anywhere ${isActive ? "bg-pending-soft text-pending" : "bg-approved-soft text-approved"}`}
      >
        {status}
      </p>
      {children}
    </section>
  );
}
