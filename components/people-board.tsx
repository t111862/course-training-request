import { io } from "next/cache";
import Link from "next/link";
import { AdminButtons, PromoteButton } from "@/components/account-buttons";
import { AccountRow } from "@/components/account-row";
import { EmployeeForm } from "@/components/employee-form";
import { ListMessage } from "@/components/list-message";
import { NewAdminForm } from "@/components/new-admin-form";
import { Popup } from "@/components/popup";
import type { SavedDepartment } from "@/data/employees";
import type { Account, Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { listAccounts } from "@/lib/accounts-db";
import { primaryButton, secondaryButton } from "@/lib/button-styles";
import { listDepartments } from "@/lib/departments-db";
import { formatCount } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type PeopleBoardProps = { locale: Locale; role: Role; dictionary: Dictionary };

/** Every account, with what the manager or the admin can change. */
export async function PeopleBoard({
  locale,
  role,
  dictionary,
}: PeopleBoardProps) {
  await io();

  const { common, employeeForm, people } = dictionary;
  let accounts: Account[];
  let departments: SavedDepartment[];
  try {
    [accounts, departments] = await Promise.all([
      listAccounts(),
      listDepartments(),
    ]);
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...people.loadFailed} />;
  }

  const isAdmin = role === "admin";
  const me = accounts.find(({ isMe }) => isMe);
  const canAddAdmins = isAdmin && !me?.adminUntil;
  const shared = { locale, dictionary };

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Popup
          label={people.addEmployee}
          className={primaryButton}
          title={employeeForm.title}
          intro={employeeForm.intro}
          closeLabel={common.close}
        >
          <EmployeeForm
            locale={locale}
            labels={employeeForm}
            departments={departments}
          />
        </Popup>
        {canAddAdmins && (
          <Popup
            label={people.addAdmin}
            className={secondaryButton}
            title={people.newAdmin.title}
            intro={people.newAdmin.intro}
            closeLabel={common.close}
          >
            <NewAdminForm departments={departments} {...shared} />
          </Popup>
        )}
      </div>
      <p className="mt-8 mb-3 text-sm text-muted">
        {formatCount(accounts.length, dictionary.accounts, locale)}
      </p>
      <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
        {accounts.map((account) => (
          <AccountRow key={account.employeeId} account={account} {...shared}>
            {isAdmin && account.isMe && (
              <Link
                href={`/${locale}/${role}/profile`}
                className={`${secondaryButton} text-center max-sm:flex-1`}
              >
                {people.profile.open}
              </Link>
            )}
            {isAdmin &&
              !account.isMe &&
              (canAddAdmins || account.role !== "admin") && (
                <AdminButtons
                  account={account}
                  departments={departments}
                  canAddAdmins={canAddAdmins}
                  {...shared}
                />
              )}
            {!isAdmin && account.role === "employee" && (
              <PromoteButton account={account} {...shared} />
            )}
          </AccountRow>
        ))}
      </ul>
    </>
  );
}
