import { useUserData } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useUserData";
import { DataTable } from "@/apps/intelligent-pricing-and-risk-orchestration/components/DataTable";
import { StatusBadge } from "@/apps/intelligent-pricing-and-risk-orchestration/components/StatusBadge";
import { Invoice } from "@/apps/intelligent-pricing-and-risk-orchestration/types/policy";

export default function InvoicesPage() {
  const { userInvoices, isLoading } = useUserData();
  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  const formatCurrency = (a: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(a);
  const columns = [
    { key: "invoice_number", header: "Invoice #", render: (i: Invoice) => <span className="font-mono text-sm text-primary">{i.invoice_number}</span> },
    { key: "company_name", header: "Company", render: (i: Invoice) => <span className="font-medium">{i.company_name}</span> },
    { key: "bill_amount", header: "Amount", render: (i: Invoice) => <span className="font-semibold">{formatCurrency(i.bill_amount)}</span> },
    { key: "bill_date", header: "Date", render: (i: Invoice) => formatDate(i.bill_date) },
    { key: "bill_status", header: "Status", render: (i: Invoice) => <StatusBadge status={i.bill_status} /> },
  ];
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">My Invoices</h1>
        <p className="text-muted-foreground mt-1">Track your billing and invoice statuses</p>
      </div>
      <DataTable columns={columns} data={userInvoices} isLoading={isLoading} emptyMessage="No invoices found for your account" />
    </div>
  );
}
