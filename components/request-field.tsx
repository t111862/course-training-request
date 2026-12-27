import type { ReactNode } from "react";

type RequestFieldProps = {
  label: string;
  children: ReactNode;
  fullRowOnPhone?: boolean;
};

/** A labelled value. On wide screens the label moves to the column title. */
export function RequestField({
  label,
  children,
  fullRowOnPhone = false,
}: RequestFieldProps) {
  return (
    <div className={`min-w-0 ${fullRowOnPhone ? "max-md:col-span-2" : ""}`}>
      <dt className="text-sm text-muted lg:sr-only">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
