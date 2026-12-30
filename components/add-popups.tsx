"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { loadDepartments, loadProfile } from "@/app/actions";
import { DepartmentForm } from "@/components/department-form";
import { EmployeeForm } from "@/components/employee-form";
import { FormAlert } from "@/components/form-alert";
import { Modal } from "@/components/modal";
import { RequestForm } from "@/components/request-form";
import type { Course } from "@/data/courses";
import type { Department } from "@/data/employees";
import type { Profile } from "@/data/profile";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type AddPopups = {
  openEmployee: () => void;
  openDepartment: () => void;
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
  | { kind: "department" }
  | { kind: "employee"; departments: Department[] }
  | { kind: "request"; profile: Profile; course?: Course };

/** The title shows at once, while the form waits for its list. */
type PopupState = {
  kind: Popup["kind"];
  content: Popup | "loading" | "failed";
};

type AddPopupsProviderProps = {
  locale: Locale;
  labels: Pick<
    Dictionary,
    "add" | "departmentForm" | "employeeForm" | "form" | "currencies"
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
    kind: Popup["kind"],
    load: () => Promise<Popup | null>,
  ) {
    const opened: PopupState = { kind, content: "loading" };
    setPopup(opened);
    // The server may not be reached.
    const content = (await load().catch(() => null)) ?? "failed";
    // Ignored when the popup was closed in the meantime.
    setPopup((current) => (current === opened ? { kind, content } : current));
  }

  const popups: AddPopups = {
    openDepartment: () =>
      setPopup({ kind: "department", content: { kind: "department" } }),
    openEmployee: () =>
      open("employee", async () => {
        const departments = await loadDepartments();
        return departments && { kind: "employee", departments };
      }),
    openRequest: (course) =>
      open("request", async () => {
        const profile = await loadProfile();
        return profile && { kind: "request", profile, course };
      }),
  };

  const headings = {
    department: labels.departmentForm,
    employee: labels.employeeForm,
    request: labels.form,
  };

  function renderForm(content: PopupState["content"]) {
    if (content === "loading") return <p role="status">{labels.add.loading}</p>;
    if (content === "failed")
      return <FormAlert message={labels.add.loadFailed} />;

    switch (content.kind) {
      case "department":
        return <DepartmentForm locale={locale} labels={labels.departmentForm} />;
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
          title={headings[popup.kind].title}
          intro={headings[popup.kind].intro}
          closeLabel={labels.add.close}
          onClose={() => setPopup(null)}
        >
          {renderForm(popup.content)}
        </Modal>
      )}
    </AddPopupsContext>
  );
}
