import {
  deleteAccountOf,
  endSuspension,
  promoteEmployee,
} from "@/app/admin-actions";
import { AccountProfileForm } from "@/components/account-profile-form";
import { AccountForm } from "@/components/account-form";
import { ConfirmForm } from "@/components/confirm-form";
import { DurationForm } from "@/components/duration-form";
import { Popup } from "@/components/popup";
import { ResetPasswordForm } from "@/components/reset-password-form";
import type { SavedDepartment } from "@/data/employees";
import type { Account } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import {
  dangerButton,
  primaryButton,
  secondaryButton,
} from "@/lib/button-styles";
import { fillText } from "@/lib/fill-text";
import type { Locale } from "@/lib/i18n";

type ButtonsProps = {
  account: Account;
  locale: Locale;
  dictionary: Dictionary;
};

/** The manager can only turn an employee into a supervisor. */
export function PromoteButton({ account, locale, dictionary }: ButtonsProps) {
  const { common, people } = dictionary;
  const labels = people.promote;
  const name = account.name[locale];

  return (
    <Popup
      label={labels.open}
      ariaLabel={`${labels.open}: ${name}`}
      className={secondaryButton}
      title={fillText(labels.title, { name })}
      intro={labels.intro}
      closeLabel={common.close}
    >
      <ConfirmForm
        label={labels.open}
        savingLabel={common.saving}
        cancelLabel={common.cancel}
        failed={common.failed}
        className={primaryButton}
        run={promoteEmployee.bind(null, account.employeeId)}
        notices={{ done: fillText(labels.saved, { name }) }}
      />
    </Popup>
  );
}

type AdminButtonsProps = ButtonsProps & {
  departments: SavedDepartment[];
  canAddAdmins: boolean;
};

/** Edit profile, Role, Suspend, Reset password and Delete, for the admins. */
export function AdminButtons({
  account,
  departments,
  canAddAdmins,
  locale,
  dictionary,
}: AdminButtonsProps) {
  const { common, people, remove } = dictionary;
  const name = account.name[locale];
  const { suspension } = dictionary.system;
  const suspendLabel = account.suspension ? suspension.stop : suspension.start;

  return (
    <>
      <Popup
        label={people.profile.open}
        ariaLabel={`${people.profile.open}: ${name}`}
        className={`${secondaryButton} max-sm:flex-1`}
        title={fillText(people.profile.title, { name })}
        intro={people.profile.intro}
        closeLabel={common.close}
      >
        <AccountProfileForm
          account={account}
          departments={departments}
          locale={locale}
          dictionary={dictionary}
        />
      </Popup>
      <Popup
        label={people.edit.open}
        ariaLabel={`${people.edit.open}: ${name}`}
        className={`${secondaryButton} max-sm:flex-1`}
        title={fillText(people.edit.title, { name })}
        intro={people.edit.intro}
        closeLabel={common.close}
      >
        <AccountForm
          account={account}
          departments={departments}
          canAddAdmins={canAddAdmins}
          locale={locale}
          dictionary={dictionary}
        />
      </Popup>
      <Popup
        label={people.password.open}
        ariaLabel={`${people.password.open}: ${name}`}
        className={`${secondaryButton} max-sm:flex-1`}
        title={fillText(people.password.title, { name })}
        intro={people.password.intro}
        closeLabel={common.close}
      >
        <ResetPasswordForm
          employeeId={account.employeeId}
          name={name}
          dictionary={dictionary}
        />
      </Popup>
      {account.role === "manager" && (
        <Popup
          label={suspendLabel}
          ariaLabel={`${suspendLabel}: ${name}`}
          className={`${account.suspension ? secondaryButton : dangerButton} max-sm:flex-1`}
          title={`${suspendLabel}: ${name}`}
          intro={account.suspension ? people.suspend.endIntro : suspension.hint}
          closeLabel={common.close}
        >
          {account.suspension ? (
            <ConfirmForm
              label={suspension.stop}
              savingLabel={common.saving}
              cancelLabel={common.cancel}
              failed={common.failed}
              run={endSuspension}
              notices={{ done: fillText(people.suspend.ended, { name }) }}
            />
          ) : (
            <DurationForm
              kind="suspension"
              dictionary={dictionary}
              notice={fillText(people.suspend.saved, { name })}
            />
          )}
        </Popup>
      )}
      {/* The manager's account can never be deleted. */}
      {account.role !== "manager" && (
        <Popup
          label={remove.open}
          ariaLabel={`${remove.open}: ${name}`}
          className={`${dangerButton} max-sm:flex-1`}
          title={fillText(remove.title, { name })}
          intro={people.remove.intro}
          closeLabel={common.close}
        >
          <ConfirmForm
            label={remove.open}
            savingLabel={remove.submitting}
            cancelLabel={remove.cancel}
            failed={remove.failed}
            className={dangerButton}
            run={deleteAccountOf.bind(null, account.employeeId)}
            notices={{ done: fillText(people.remove.saved, { name }) }}
          />
        </Popup>
      )}
    </>
  );
}
