import type { LinkStatus } from "@/lib/types";

const styles: Record<LinkStatus, string> = {
  active: "bg-success text-success-ink",
  paused: "bg-neutral text-muted",
  expired: "bg-danger text-danger-deep",
};

const labels: Record<LinkStatus, string> = {
  active: "Active",
  paused: "Paused",
  expired: "Expired",
};

export function StatusBadge({ status }: { status: LinkStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold leading-5 ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
