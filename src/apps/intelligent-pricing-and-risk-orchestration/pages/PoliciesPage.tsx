import { useUserData } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useUserData";
import { DataTable } from "@/apps/intelligent-pricing-and-risk-orchestration/components/DataTable";
import { StatusBadge } from "@/apps/intelligent-pricing-and-risk-orchestration/components/StatusBadge";
import { Policy } from "@/apps/intelligent-pricing-and-risk-orchestration/types/policy";
import { Progress } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/progress";

export default function PoliciesPage() {
  const { userPolicies, isLoading } = useUserData();
  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  const formatCurrency = (a: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(a);
  const columns = [
    { key: "policy_id", header: "Policy ID", render: (i: Policy) => <span className="font-mono text-sm text-primary">{i.policy_id}</span> },
    { key: "policy_name", header: "Name", render: (i: Policy) => <span className="font-medium">{i.policy_name}</span> },
    { key: "policy_category", header: "Category" },
    { key: "policy_amount", header: "Coverage", render: (i: Policy) => (
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span>{formatCurrency(i.policy_utilised)}</span>
          <span className="text-muted-foreground">/ {formatCurrency(i.policy_amount)}</span>
        </div>
        <Progress value={(i.policy_utilised / i.policy_amount) * 100} className="h-1.5" />
      </div>
    )},
    { key: "policy_end_date", header: "Valid Until", render: (i: Policy) => formatDate(i.policy_end_date) },
    { key: "policy_status", header: "Status", render: (i: Policy) => <StatusBadge status={i.policy_status} /> },
  ];
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">My Policies</h1>
        <p className="text-muted-foreground mt-1">View and manage your insurance policies</p>
      </div>
      <DataTable columns={columns} data={userPolicies} isLoading={isLoading} emptyMessage="No policies found for your account" />
    </div>
  );
}
