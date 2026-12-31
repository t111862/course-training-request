import { DecisionForm } from "@/components/decision-form";
import { Popup } from "@/components/popup";
import type { SavedDepartment } from "@/data/employees";
import type { TrainingRequest } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";
import { dangerButton, primaryButton } from "@/lib/button-styles";
import type { Locale } from "@/lib/i18n";

type DecisionButtonsProps = {
  request: TrainingRequest;
  step: "supervisor" | "manager";
  departments: SavedDepartment[];
  locale: Locale;
  dictionary: Dictionary;
};

/** Approve and Decline. Each opens a popup for the note. */
export function DecisionButtons({
  request,
  step,
  departments,
  locale,
  dictionary,
}: DecisionButtonsProps) {
  const labels = dictionary.requests.decide;
  const choices = [
    {
      approve: true,
      label: labels.approve[step],
      className: primaryButton,
      intro:
        step === "manager" && request.isSuggestion
          ? labels.intro.suggestion
          : labels.intro[step],
    },
    {
      approve: false,
      label: labels.reject,
      className: dangerButton,
      intro: labels.intro.reject,
    },
  ];

  return (
    <div className="flex flex-wrap gap-3">
      {choices.map(({ approve, label, className, intro }) => (
        <Popup
          key={label}
          label={label}
          ariaLabel={`${label}: ${request.id}`}
          className={`${className} max-sm:flex-1`}
          title={`${label}: ${request.translatedCourse ?? request.course}`}
          intro={intro}
          closeLabel={dictionary.common.close}
        >
          <DecisionForm
            request={request}
            step={step}
            approve={approve}
            departments={departments}
            locale={locale}
            dictionary={dictionary}
          />
        </Popup>
      ))}
    </div>
  );
}
