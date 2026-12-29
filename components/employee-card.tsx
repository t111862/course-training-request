import type { Employee } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type EmployeeCardProps = {
  employee: Employee;
  locale: Locale;
  labels: Dictionary["form"]["employeeCard"];
};

/** ID, name and department of the chosen employee, from the database. */
export function EmployeeCard({ employee, locale, labels }: EmployeeCardProps) {
  const items = [
    { label: labels.id, value: employee.id },
    { label: labels.name, value: employee.name[locale] },
    { label: labels.department, value: employee.department[locale] },
  ];

  return (
    <dl
      aria-live="polite"
      className="mt-2 grid gap-x-4 gap-y-2 rounded-lg bg-brand-soft px-4 py-3 sm:grid-cols-[1fr_2fr_2fr]"
    >
      {items.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="font-medium wrap-anywhere text-brand">
            <bdi>{value}</bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}
