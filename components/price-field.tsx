import { controlStyles, FormField } from "@/components/form-field";
import { currencies, type Currency } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";

type PriceFieldProps = {
  label: string;
  currencyLabel: string;
  currencyNames: Dictionary["currencies"];
  hint: string;
  error?: string;
  defaultCost?: number;
  defaultCurrency?: Currency;
};

/** The course price with its currency next to it. */
export function PriceField({
  label,
  currencyLabel,
  currencyNames,
  hint,
  error,
  defaultCost,
  defaultCurrency = currencies[0],
}: PriceFieldProps) {
  const id = "field-cost";

  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
        <input
          id={id}
          name="cost"
          defaultValue={defaultCost}
          inputMode="decimal"
          autoComplete="off"
          aria-required="true"
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-note`}
          className={controlStyles}
        />
        <select
          name="currency"
          aria-label={currencyLabel}
          defaultValue={defaultCurrency}
          className={controlStyles}
        >
          {currencies.map((currency) => (
            <option key={currency} value={currency}>
              {currencyNames[currency]}
            </option>
          ))}
        </select>
      </div>
    </FormField>
  );
}
