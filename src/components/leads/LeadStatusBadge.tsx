import { cn } from "@/lib/utils";
import type { LeadStatus } from "@/types";

const STATUS_CONFIG: Record<
  LeadStatus,
  { label: string; className: string }
> = {
  new: {
    label: "New",
    className: "bg-blue-100 text-blue-800",
  },
  reviewed: {
    label: "Reviewed",
    className: "bg-yellow-100 text-yellow-800",
  },
  contacted: {
    label: "Contacted",
    className: "bg-purple-100 text-purple-800",
  },
  responded: {
    label: "Responded",
    className: "bg-orange-100 text-orange-800",
  },
  converted: {
    label: "Converted ✓",
    className: "bg-emerald-100 text-emerald-800",
  },
  not_applicable: {
    label: "N/A",
    className: "bg-gray-100 text-gray-500",
  },
};

interface Props {
  status: LeadStatus;
  className?: string;
}

export default function LeadStatusBadge({ status, className }: Props) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.new;
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
