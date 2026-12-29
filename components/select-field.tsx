import type { ComponentProps } from "react";
import { controlStyles, FormField } from "@/components/form-field";

type SelectFieldProps = ComponentProps<"select"> & {
  name: string;
  label: string;
  placeholder: string;
  options: { value: string; label: string }[];
  hint?: string;
  error?: string;
};

export function SelectField({
  label,
  placeholder,
  options,
  hint,
  error,
  ...select
}: SelectFieldProps) {
  const id = `field-${select.name}`;

  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <select
        defaultValue=""
        {...select}
        id={id}
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={controlStyles}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}
