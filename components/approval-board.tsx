import { io } from "next/cache";
import { ChangeCard } from "@/components/change-card";
import { ListMessage } from "@/components/list-message";
import type { CourseChange } from "@/data/courses";
import type { Role } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import { listCourseChanges } from "@/lib/course-changes-db";
import type { Locale } from "@/lib/i18n";
import { getProfile } from "@/lib/profiles-db";

type ApprovalBoardProps = { locale: Locale; dictionary: Dictionary };

/** Courses that supervisors sent. A supervisor only sees their own. */
export async function ApprovalBoard({ locale, dictionary }: ApprovalBoardProps) {
  await io();

  const { approvals, denied } = dictionary;
  let changes: CourseChange[] = [];
  let role: Role | undefined;
  try {
    role = (await getProfile())?.role;
    if (role && role !== "employee") changes = await listCourseChanges();
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...approvals.loadFailed} />;
  }
  if (!role || role === "employee") return <ListMessage role="alert" {...denied} />;
  if (changes.length === 0) {
    return <ListMessage role="status" {...approvals.empty[role]} />;
  }

  return (
    <ul className="mt-8 grid gap-4">
      {changes.map((change) => (
        <ChangeCard
          key={change.id}
          change={change}
          canDecide={role === "manager" && change.status === "pending"}
          locale={locale}
          dictionary={dictionary}
        />
      ))}
    </ul>
  );
}
