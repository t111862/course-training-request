import { useId } from "react";

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
};

export function SearchField({
  value,
  onChange,
  label,
  placeholder,
}: SearchFieldProps) {
  const id = useId();

  return (
    <div className="w-full lg:max-w-xs">
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-11 w-full rounded-lg border border-control bg-surface px-3 text-base placeholder:text-muted"
      />
    </div>
  );
}
