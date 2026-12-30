"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  loadAttachmentTypes,
  loadDepartments,
  loadProfile,
} from "@/app/actions";
import { CourseForm, type CourseEditorRole } from "@/components/course-form";
import { DepartmentForm } from "@/components/department-form";
import { EmployeeForm } from "@/components/employee-form";
import { FormAlert } from "@/components/form-alert";
import { Modal } from "@/components/modal";
import { RequestForm } from "@/components/request-form";
import type { AttachmentType } from "@/data/attachments";
import type { Course } from "@/data/courses";
import type { Department, SavedDepartment } from "@/data/employees";
import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type AddPopups = {
  openEmployee: () => void;
  /** With a department, the popup edits it. */
  openDepartment: (department?: SavedDepartment) => void;
  /** With a course, the popup edits it. */
  openCourse: (role: CourseEditorRole, course?: Course) => void;
  /** With a course, the form is already filled in. */
  openRequest: (course?: Course) => void;
};

const AddPopupsContext = createContext<AddPopups | null>(null);

export function useAddPopups() {
  const popups = useContext(AddPopupsContext);
  if (!popups) throw new Error("useAddPopups needs AddPopupsProvider");
  return popups;
}

type Popup =
  | { kind: "department"; department?: SavedDepartment }
  | { kind: "course"; role: CourseEditorRole; course?: Course }
  | { kind: "employee"; departments: Department[] }
  | {
      kind: "request";
      profile: Profile;
      attachmentTypes: AttachmentType[];
      course?: Course;
    };

/** The title shows at once, while the form waits for its list. */
type PopupState = {
  heading: { title: string; intro: string };
  content: Popup | "loading" | "failed";
};

type AddPopupsProviderProps = {
  locale: Locale;
  labels: Pick<
    Dictionary,
    | "add"
    | "attachments"
    | "courseForm"
    | "departmentForm"
    | "employeeForm"
    | "form"
    | "currencies"
  >;
  children: ReactNode;
};

/** Lets any button on any page open one of the popups. */
export function AddPopupsProvider({
  locale,
  labels,
  children,
}: AddPopupsProviderProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [popup, setPopup] = useState<PopupState | null>(null);

  /** Loads the list each time, so whatever was just saved is in it. */
  async function open(
    heading: PopupState["heading"],
    load: () => Promise<Popup | null>,
  ) {
    const opened: PopupState = { heading, content: "loading" };
    setPopup(opened);
    // The server may not be reached.
    const content = (await load().catch(() => null)) ?? "failed";
    // Ignored when the popup was closed in the meantime.
    setPopup((current) => (current === opened ? { heading, content } : current));
  }

  const popups: AddPopups = {
    openDepartment: (department) =>
      setPopup({
        heading: department ? labels.departmentForm.edit : labels.departmentForm,
        content: { kind: "department", department },
      }),
    openCourse: (role, course) =>
      setPopup({
        heading: {
          title: course ? labels.courseForm.editTitle : labels.courseForm.title,
          intro: labels.courseForm[role].intro,
        },
        content: { kind: "course", role, course },
      }),
    openEmployee: () =>
      open(labels.employeeForm, async () => {
        const departments = await loadDepartments();
        return departments && { kind: "employee", departments };
      }),
    openRequest: (course) =>
      open(labels.form, async () => {
        const [profile, attachmentTypes] = await Promise.all([
          loadProfile(),
          loadAttachmentTypes(),
        ]);
        return (
          profile &&
          attachmentTypes && {
            kind: "request",
            profile,
            attachmentTypes,
            course,
          }
        );
      }),
  };

  function renderForm(content: PopupState["content"]) {
    if (content === "loading") return <p role="status">{labels.add.loading}</p>;
    if (content === "failed")
      return <FormAlert message={labels.add.loadFailed} />;

    switch (content.kind) {
      case "department":
        return (
          <DepartmentForm
            locale={locale}
            labels={labels.departmentForm}
            department={content.department}
          />
        );
      case "course":
        return (
          <CourseForm
            labels={labels.courseForm}
            requestLabels={labels.form}
            currencyNames={labels.currencies}
            role={content.role}
            course={content.course}
            closeLabel={labels.add.close}
            onClose={() => dialog.current?.close()}
          />
        );
      case "employee":
        return (
          <EmployeeForm
            locale={locale}
            labels={labels.employeeForm}
            departments={content.departments}
          />
        );
      case "request":
        return (
          <RequestForm
            locale={locale}
            labels={labels.form}
            currencyNames={labels.currencies}
            attachmentLabels={labels.attachments}
            attachmentTypes={content.attachmentTypes}
            profile={content.profile}
            course={content.course}
            onClose={() => dialog.current?.close()}
          />
        );
    }
  }

  return (
    <AddPopupsContext value={popups}>
      {children}
      {popup && (
        <Modal
          ref={dialog}
          title={popup.heading.title}
          intro={popup.heading.intro}
          closeLabel={labels.add.close}
          onClose={() => setPopup(null)}
        >
          {renderForm(popup.content)}
        </Modal>
      )}
    </AddPopupsContext>
  );
}
