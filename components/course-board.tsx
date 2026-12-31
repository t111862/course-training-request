import { io } from "next/cache";
import { CourseForm } from "@/components/course-form";
import { CourseManager } from "@/components/course-manager";
import { CoursePicker } from "@/components/course-picker";
import { ListMessage } from "@/components/list-message";
import { Popup } from "@/components/popup";
import type { AttachmentType } from "@/data/attachments";
import type { Course } from "@/data/courses";
import type { SavedDepartment } from "@/data/employees";
import { canManage, type Profile, type Role } from "@/data/profile";
import type { RequestStatus } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { listAttachmentTypes } from "@/lib/attachments-db";
import { primaryButton } from "@/lib/button-styles";
import { listCourses } from "@/lib/courses-db";
import { listDepartments } from "@/lib/departments-db";
import type { Locale } from "@/lib/i18n";
import { getProfile } from "@/lib/profiles-db";
import { listOpenRequests } from "@/lib/requests-db";

type CourseBoardProps = { locale: Locale; role: Role; dictionary: Dictionary };

/** Employees and supervisors choose courses. The manager and the admins edit them. */
export async function CourseBoard({
  locale,
  role,
  dictionary,
}: CourseBoardProps) {
  await io();

  const { common, courseForm, courses: labels, requests } = dictionary;
  const isManager = canManage(role);
  let profile: Profile | null;
  let courses: Course[];
  let departments: SavedDepartment[] = [];
  let attachmentTypes: AttachmentType[] = [];
  let open = new Map<number, RequestStatus>();
  try {
    profile = await getProfile();
    if (!profile) throw new Error("Could not load courses: signed out");
    [courses, departments, attachmentTypes, open] = await Promise.all([
      listCourses(),
      isManager ? listDepartments() : [],
      isManager ? [] : listAttachmentTypes(),
      isManager
        ? new Map<number, RequestStatus>()
        : listOpenRequests(profile.employeeId),
    ]);
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...labels.loadFailed} />;
  }

  const kind = isManager ? "publish" : "suggest";
  const noteHint =
    labels.popup.noteHint[role === "employee" ? "employee" : "supervisor"];
  const enabledTypes = attachmentTypes.filter((type) => type.isEnabled);

  return (
    <>
      {profile.isArchived && !isManager ? (
        <p className="mt-6 rounded-lg bg-pending-soft px-4 py-3 text-pending">
          {requests.readOnly}
        </p>
      ) : (
        <div className="mt-6 grid sm:justify-start">
          <Popup
            label={courseForm[kind].open}
            className={primaryButton}
            title={courseForm[kind].title}
            intro={courseForm[kind].intro}
            closeLabel={common.close}
          >
            {isManager ? (
              <CourseForm
                kind="publish"
                departments={departments}
                locale={locale}
                dictionary={dictionary}
              />
            ) : (
              <CourseForm
                kind="suggest"
                noteHint={noteHint}
                attachmentTypes={enabledTypes}
                locale={locale}
                dictionary={dictionary}
              />
            )}
          </Popup>
        </div>
      )}
      {courses.length === 0 ? (
        <ListMessage role="status" {...labels.empty} />
      ) : isManager ? (
        <CourseManager
          courses={courses}
          departments={departments}
          locale={locale}
          dictionary={dictionary}
        />
      ) : (
        <CoursePicker
          courses={courses.map((course) => {
            const status = open.get(course.id) ?? null;
            const isEmployeesOnly =
              role === "supervisor" && course.audience === "department";
            return {
              ...course,
              status,
              isEmployeesOnly,
              canSelect: !status && !profile.isArchived && !isEmployeesOnly,
            };
          })}
          noteHint={noteHint}
          attachmentTypes={enabledTypes}
          locale={locale}
          dictionary={dictionary}
        />
      )}
    </>
  );
}
