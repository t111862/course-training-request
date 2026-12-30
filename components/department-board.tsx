import { io } from "next/cache";
import { deleteDepartment } from "@/app/actions";
import { DeleteButton } from "@/components/delete-button";
import { EditDepartmentButton } from "@/components/edit-buttons";
import { ListMessage } from "@/components/list-message";
import type { SavedDepartment } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import { secondaryButton } from "@/lib/button-styles";
import { listDepartments } from "@/lib/departments-db";
import { locales, type Locale } from "@/lib/i18n";
import { getProfile } from "@/lib/profiles-db";

type DepartmentBoardProps = { locale: Locale; dictionary: Dictionary };

/** Every department with Edit and Delete, for managers. */
export async function DepartmentBoard({
  locale,
  dictionary,
}: DepartmentBoardProps) {
  await io();

  const { add, departments: labels, denied, remove } = dictionary;
  let departments: SavedDepartment[];
  let isManager: boolean;
  try {
    isManager = (await getProfile())?.role === "manager";
    departments = isManager ? await listDepartments() : [];
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...labels.loadFailed} />;
  }
  if (!isManager) return <ListMessage role="alert" {...denied} />;
  if (departments.length === 0) {
    return <ListMessage role="status" {...labels.empty} />;
  }

  const other = locales.find((item) => item !== locale) ?? locale;
  return (
    <ul className="mt-8 divide-y divide-line rounded-xl border border-line bg-surface">
      {departments.map((department) => (
        <li
          key={department.id}
          className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="min-w-0">
            <h2 className="font-semibold wrap-anywhere">{department[locale]}</h2>
            <p lang={other} className="text-sm text-muted wrap-anywhere">
              <bdi>{department[other]}</bdi>
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <EditDepartmentButton
              department={department}
              aria-label={`${labels.edit}: ${department[locale]}`}
              className={`${secondaryButton} max-sm:flex-1`}
            >
              {labels.edit}
            </EditDepartmentButton>
            <DeleteButton
              subject={department[locale]}
              labels={remove}
              intro={labels.deleteIntro}
              inUse={labels.inUse}
              closeLabel={add.close}
              remove={deleteDepartment.bind(null, department.id)}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
