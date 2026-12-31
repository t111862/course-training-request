import { io } from "next/cache";
import { deleteDepartment } from "@/app/actions";
import { ConfirmForm } from "@/components/confirm-form";
import { DepartmentForm } from "@/components/department-form";
import { ListMessage } from "@/components/list-message";
import { Popup } from "@/components/popup";
import type { SavedDepartment } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import {
  dangerButton,
  primaryButton,
  secondaryButton,
} from "@/lib/button-styles";
import { listDepartments } from "@/lib/departments-db";
import { fillText } from "@/lib/fill-text";
import { locales, type Locale } from "@/lib/i18n";

type DepartmentBoardProps = { locale: Locale; dictionary: Dictionary };

/** Every open department with Add, Edit and Delete. */
export async function DepartmentBoard({
  locale,
  dictionary,
}: DepartmentBoardProps) {
  await io();

  const {
    common,
    departmentForm,
    departments: labels,
    remove,
  } = dictionary;
  let departments: SavedDepartment[];
  try {
    departments = await listDepartments();
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...labels.loadFailed} />;
  }

  const other = locales.find((item) => item !== locale) ?? locale;
  return (
    <>
      <div className="mt-6 grid sm:justify-start">
        <Popup
          label={labels.add}
          className={primaryButton}
          title={departmentForm.title}
          intro={departmentForm.intro}
          closeLabel={common.close}
        >
          <DepartmentForm locale={locale} labels={departmentForm} />
        </Popup>
      </div>
      {departments.length === 0 ? (
        <ListMessage role="status" {...labels.empty} />
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-xl border border-line bg-surface">
          {departments.map((department) => {
            const name = department[locale];
            return (
              <li
                key={department.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0">
                  <h2 className="font-semibold wrap-anywhere">{name}</h2>
                  <p lang={other} className="text-sm text-muted wrap-anywhere">
                    <bdi>{department[other]}</bdi>
                  </p>
                </div>
                <div className="flex shrink-0 gap-3">
                  <Popup
                    label={labels.edit}
                    ariaLabel={`${labels.edit}: ${name}`}
                    className={`${secondaryButton} max-sm:flex-1`}
                    title={departmentForm.edit.title}
                    intro={departmentForm.edit.intro}
                    closeLabel={common.close}
                  >
                    <DepartmentForm
                      locale={locale}
                      labels={departmentForm}
                      department={department}
                    />
                  </Popup>
                  <Popup
                    label={remove.open}
                    ariaLabel={`${remove.open}: ${name}`}
                    className={`${dangerButton} max-sm:flex-1`}
                    title={fillText(remove.title, { name })}
                    intro={labels.deleteIntro}
                    closeLabel={common.close}
                  >
                    <ConfirmForm
                      label={remove.open}
                      savingLabel={remove.submitting}
                      cancelLabel={remove.cancel}
                      failed={remove.failed}
                      className={dangerButton}
                      run={deleteDepartment.bind(null, department.id)}
                      notices={{
                        archived: fillText(labels.archived, { name }),
                        deleted: fillText(labels.deleted, { name }),
                      }}
                      errors={{ pending: labels.pending }}
                    />
                  </Popup>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
