import { useUserData } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useUserData";
import { DataTable } from "@/apps/intelligent-pricing-and-risk-orchestration/components/DataTable";
import { Company } from "@/apps/intelligent-pricing-and-risk-orchestration/types/policy";
import { Mail, MapPin, Building2 } from "lucide-react";

export default function CompaniesPage() {
  const { companies, isLoading } = useUserData();
  const columns = [
    { key: "company_name", header: "Company Name", render: (item: Company) => (
      <div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /><span className="font-medium">{item.company_name}</span></div>
    )},
    { key: "company_email", header: "Email", render: (item: Company) => (
      <div className="flex items-center gap-2 text-muted-foreground"><Mail className="w-4 h-4" />{item.company_email}</div>
    )},
    { key: "company_address", header: "Address", render: (item: Company) => (
      <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="w-4 h-4" />{item.company_address}</div>
    )},
  ];
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Partner Companies</h1>
        <p className="text-muted-foreground mt-1">Network of partner hospitals and healthcare providers</p>
      </div>
      <DataTable columns={columns} data={companies} isLoading={isLoading} emptyMessage="No partner companies found" />
    </div>
  );
}
