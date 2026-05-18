import { cn } from "@/apps/intelligent-pricing-and-risk-orchestration/lib/utils";

type StatusType = "Approved" | "Pending" | "Rejected" | "Active" | "Expired";

interface StatusBadgeProps { status: StatusType; className?: string; }

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusClass = () => {
    switch (status) {
      case "Approved":
      case "Active": return "status-active";
      case "Pending": return "status-pending";
      case "Rejected": return "status-rejected";
      case "Expired": return "status-expired";
      default: return "status-pending";
    }
  };
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", getStatusClass(), className)}>
      {status}
    </span>
  );
}
