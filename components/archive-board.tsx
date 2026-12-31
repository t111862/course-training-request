import { io } from "next/cache";
import { ListMessage } from "@/components/list-message";
import { RequestList } from "@/components/request-list";
import type { SavedDepartment } from "@/data/employees";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { listDepartments } from "@/lib/departments-db";
import type { Locale } from "@/lib/i18n";
import { listRequests } from "@/lib/requests-db";
import { translateCourse } from "@/lib/translate-course";

type ArchiveBoardProps = { locale: Locale; dictionary: Dictionary };

/** Archived departments with their requests. A supervisor only gets their own. */
export async function ArchiveBoard({ locale, dictionary }: ArchiveBoardProps) {
  await io();

  const { archive } = dictionary;
  let departments: SavedDepartment[];
  let requests: TrainingRequest[] = [];
  try {
    departments = await listDepartments(true);
    if (departments.length > 0) requests = await listRequests();
  } catch (error) {
    console.error(error);
    return <ListMessage role="alert" {...archive.loadFailed} />;
  }
  if (departments.length === 0) {
    return <ListMessage role="status" {...archive.empty} />;
  }

  const translated = await Promise.all(
    requests.map((request) => translateCourse(request, locale)),
  );
  return (
    <div className="mt-8 grid gap-8">
      {departments.map((department) => {
        const own = translated.filter(
          ({ employee }) => employee.department.en === department.en,
        );
        return (
          <section key={department.id}>
            <h2 className="mb-3 text-xl font-semibold wrap-anywhere">
              {department[locale]}
            </h2>
            {own.length > 0 ? (
              <RequestList
                requests={own}
                locale={locale}
                dictionary={dictionary}
                departments={[]}
              />
            ) : (
              <p className="text-muted">{archive.noRequests}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
