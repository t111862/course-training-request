import { io } from "next/cache";
import { DeleteAccount } from "@/components/delete-account";
import { EditProfile } from "@/components/edit-profile";
import { ListMessage } from "@/components/list-message";
import { LogOutButton } from "@/components/log-out-button";
import { ProfileCard } from "@/components/profile-card";
import type { Department } from "@/data/employees";
import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { listDepartments } from "@/lib/departments-db";
import type { Locale } from "@/lib/i18n";
import { getProfile } from "@/lib/profiles-db";

type ProfileBoardProps = { locale: Locale; dictionary: Dictionary };

/** Loads the signed-in user's profile on every visit. */
export async function ProfileBoard({ locale, dictionary }: ProfileBoardProps) {
  await io();

  const { profile: labels, account, add, roles } = dictionary;
  let profile: Profile | null = null;
  let departments: Department[] = [];
  try {
    [profile, departments] = await Promise.all([getProfile(), listDepartments()]);
  } catch (error) {
    console.error(error);
  }

  const logOut = <LogOutButton locale={locale} labels={labels} />;
  if (!profile) {
    return (
      <>
        <ListMessage role="alert" {...labels.loadFailed} />
        <div className="mt-6">{logOut}</div>
      </>
    );
  }

  return (
    <div className="mt-8 max-w-2xl">
      <ProfileCard
        profile={profile}
        locale={locale}
        labels={account}
        roles={roles}
      />
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <EditProfile
          profile={profile}
          departments={departments}
          locale={locale}
          labels={labels.edit}
          account={account}
          closeLabel={add.close}
        />
        {logOut}
        <DeleteAccount
          locale={locale}
          labels={labels.remove}
          passwordLabel={account.password}
          closeLabel={add.close}
        />
      </div>
    </div>
  );
}
