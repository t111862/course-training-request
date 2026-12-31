import { io } from "next/cache";
import { DeleteAccount } from "@/components/delete-account";
import { EditProfile } from "@/components/edit-profile";
import { ListMessage } from "@/components/list-message";
import { PhotoEditor } from "@/components/photo-editor";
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

  const { profile: labels, account, common, roles } = dictionary;
  let profile: Profile | null = null;
  let departments: Department[] = [];
  try {
    [profile, departments] = await Promise.all([getProfile(), listDepartments()]);
  } catch (error) {
    console.error(error);
  }

  if (!profile) return <ListMessage role="alert" {...labels.loadFailed} />;

  return (
    <div className="mt-8 grid max-w-2xl gap-6">
      <PhotoEditor profile={profile} locale={locale} labels={labels.photo} />
      <ProfileCard profile={profile} labels={account} roles={roles} />
      <EditProfile
        profile={profile}
        departments={departments}
        locale={locale}
        labels={labels.edit}
        account={account}
      />
      <div className="grid sm:justify-end">
        <DeleteAccount
          locale={locale}
          labels={labels.remove}
          passwordLabel={account.password}
          closeLabel={common.close}
        />
      </div>
    </div>
  );
}
