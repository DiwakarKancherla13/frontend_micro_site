import { useUserData } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useUserData";
import { DataTable } from "@/apps/intelligent-pricing-and-risk-orchestration/components/DataTable";
import { StatusBadge } from "@/apps/intelligent-pricing-and-risk-orchestration/components/StatusBadge";
import { Claim } from "@/apps/intelligent-pricing-and-risk-orchestration/types/policy";

export default function ClaimsPage() {
  const { userClaims, isLoading } = useUserData();
  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  const formatCurrency = (a: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(a);
  const columns = [
    { key: "claim_id", header: "Claim ID", render: (i: Claim) => <span className="font-mono text-sm text-primary">{i.claim_id}</span> },
    { key: "policy_id", header: "Policy", render: (i: Claim) => <span className="font-mono text-sm text-muted-foreground">{i.policy_id}</span> },
    { key: "company_name", header: "Company", render: (i: Claim) => <span className="font-medium">{i.company_name}</span> },
    { key: "claim_amount", header: "Amount", render: (i: Claim) => <span className="font-semibold">{formatCurrency(i.claim_amount)}</span> },
    { key: "claim_reason", header: "Reason", render: (i: Claim) => <span className="text-sm line-clamp-1">{i.claim_reason}</span> },
    { key: "claim_date", header: "Date", render: (i: Claim) => formatDate(i.claim_date) },
    { key: "claim_status", header: "Status", render: (i: Claim) => <StatusBadge status={i.claim_status} /> },
  ];
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">My Claims</h1>
        <p className="text-muted-foreground mt-1">Monitor and track your insurance claims</p>
      </div>
      <DataTable columns={columns} data={userClaims} isLoading={isLoading} emptyMessage="No claims found for your account" />
    </div>
  );
}
