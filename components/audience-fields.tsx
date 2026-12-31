"use client";

import { useState } from "react";
import { SelectField } from "@/components/select-field";
import { audiences, type CourseAudience } from "@/data/courses";
import type { SavedDepartment } from "@/data/employees";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import type { CourseErrors } from "@/lib/validate-course";

type AudienceFieldsProps = {
  departments: SavedDepartment[];
  errors: CourseErrors;
  locale: Locale;
  labels: Dictionary["courseForm"];
  names: Dictionary["courses"]["audience"];
  /** Set when a saved course is edited. */
  defaults?: CourseAudience;
};

/** Everyone, only the supervisors, or the employees of one department. */
export function AudienceFields({
  departments,
  errors,
  locale,
  labels,
  names,
  defaults,
}: AudienceFieldsProps) {
  const [audience, setAudience] = useState(defaults?.audience ?? "everyone");

  return (
    <fieldset className="grid gap-3 sm:col-span-full">
      <legend className="mb-1 font-medium">{labels.audience}</legend>
      <div className="grid gap-1">
        {audiences.map((option) => (
          <label
            key={option}
            className="flex min-h-11 cursor-pointer items-center gap-3"
          >
            <input
              type="radio"
              name="audience"
              value={option}
              checked={audience === option}
              onChange={() => setAudience(option)}
              className="size-5 accent-brand"
            />
            {names[option]}
          </label>
        ))}
      </div>
      {audience === "department" && (
        <SelectField
          name="departmentId"
          defaultValue={defaults?.departmentId ?? ""}
          label={labels.department}
          placeholder={labels.departmentPlaceholder}
          options={departments.map((item) => ({
            value: String(item.id),
            label: item[locale],
          }))}
          error={errors.departmentId && labels.errors.departmentId}
        />
      )}
    </fieldset>
  );
}
