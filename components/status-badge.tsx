import type { RequestStatus } from "@/data/requests";
import type { Dictionary } from "@/dictionaries/en";

type StatusBadgeProps = {
  status: RequestStatus;
  labels: Dictionary["status"];
};

const styles: Record<RequestStatus, string> = {
  pending: "bg-pending-soft text-pending",
  accepted: "bg-accepted-soft text-accepted",
  approved: "bg-approved-soft text-approved",
  rejected: "bg-rejected-soft text-rejected",
};

export function StatusBadge({ status, labels }: StatusBadgeProps) {
  return (
    <span
      className={`inline-block rounded-md px-2.5 py-1 text-sm font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
