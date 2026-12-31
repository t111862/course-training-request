import { io } from "next/cache";
import Link from "next/link";
import { ListMessage } from "@/components/list-message";
import { RequestBrowser } from "@/components/request-browser";
import type { SavedDepartment } from "@/data/employees";
import { canManage, canRequest, type Role } from "@/data/profile";
import { pagePath } from "@/data/navigation";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { primaryButton } from "@/lib/button-styles";
import { listDepartments } from "@/lib/departments-db";
import type { Locale } from "@/lib/i18n";
import { listRequests } from "@/lib/requests-db";
import { translateCourse } from "@/lib/translate-course";

type RequestBoardProps = { locale: Locale; role: Role; dictionary: Dictionary };

/** Loads the requests from the database on every visit. */
export async function RequestBoard({
  locale,
  role,
  dictionary,
}: RequestBoardProps) {
  await io();

  let requests: TrainingRequest[];
  let departments: SavedDepartment[];
  try {
    [requests, departments] = await Promise.all([
      listRequests(),
      canManage(role) ? listDepartments() : [],
    ]);
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...dictionary.requests.loadFailed} />;
  }

  const toCourses = canRequest(role) && (
    <div className="mt-6 grid sm:justify-start">
      <Link href={pagePath(locale, role, "courses")} className={primaryButton}>
        {dictionary.requests.duty.toCourses}
      </Link>
    </div>
  );
  if (requests.length === 0) {
    return (
      <>
        {toCourses}
        <ListMessage role="status" {...dictionary.requests.empty} />
      </>
    );
  }

  const translated = await Promise.all(
    requests.map((request) => translateCourse(request, locale)),
  );

  return (
    <>
      {toCourses}
      <RequestBrowser
        requests={translated}
        locale={locale}
        dictionary={dictionary}
        departments={departments}
        canDecide={role !== "employee"}
      />
    </>
  );
}
