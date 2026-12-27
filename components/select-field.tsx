import { controlStyles, FormField } from "@/components/form-field";

type SelectFieldProps = {
  name: string;
  label: string;
  placeholder: string;
  options: { value: string; label: string }[];
  error?: string;
};

export function SelectField({
  name,
  label,
  placeholder,
  options,
  error,
}: SelectFieldProps) {
  const id = `field-${name}`;

  return (
    <FormField id={id} label={label} error={error}>
      <select
        id={id}
        name={name}
        defaultValue=""
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-note` : undefined}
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
