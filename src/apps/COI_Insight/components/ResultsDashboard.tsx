import { CalendarDays, Building2, Users, ShieldCheck, Table2, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Insurer { letter: string; name: string; naic?: string; }
interface CoverageLimit { label: string; value: string | null; }
interface Coverage {
  type: string;
  underwriter?: string;
  policy_number?: string;
  term_dates?: { effective?: string; expiration?: string };
  effective?: string;
  expiration?: string;
  limits?: CoverageLimit[] | Record<string, string>;
}
type Address = { street?: string; city?: string; state?: string; zip?: string };
type Party = string | { name?: string; address?: Address; phone?: string; email?: string };

interface COIData {
  issue_date?: string;
  signature?: string;
  signature_status?: string;
  producer?: Party;
  insured?: Party;
  certificate_holder?: string;
  insurers?: Insurer[];
  coverages?: Coverage[];
  description_section?: string;
  raw_response?: string;
  [key: string]: unknown;
}

function formatAddress(addr?: Address) {
  if (!addr) return "";
  return [addr.street, [addr.city, addr.state, addr.zip].filter(Boolean).join(", ")].filter(Boolean).join("\n");
}

function formatParty(val: Party | undefined) {
  if (!val) return "N/A";
  if (typeof val === "string") return val;
  const parts = [val.name, formatAddress(val.address)];
  if (val.phone) parts.push(`Phone: ${val.phone}`);
  if (val.email) parts.push(`Email: ${val.email}`);
  return parts.filter(Boolean).join("\n");
}

export const ResultsDashboard = ({ data }: { data: COIData | null }) => {
  if (!data) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <ShieldCheck className="h-16 w-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No results yet</p>
          <p className="text-sm">Upload and process a COI document to see extracted data.</p>
        </div>
      </div>
    );
  }

  const insurers = data.insurers || [];
  const coverages = data.coverages || [];
  const hasStructured = data.issue_date || data.producer || insurers.length > 0 || coverages.length > 0;

  return (
    <div className="space-y-4 overflow-y-auto">
      <h2 className="text-lg font-semibold text-foreground">Extracted COI Data</h2>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="h-4 w-4" /> Issue Date & Signature
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Issue Date</p>
            <p className="font-medium text-foreground">{data.issue_date || "N/A"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Signature</p>
            <p className="font-medium text-foreground">{data.signature || data.signature_status || "N/A"}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4" /> Producer, Insured & Certificate Holder
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          {([["Producer", data.producer], ["Insured", data.insured], ["Certificate Holder", data.certificate_holder]] as const).map(([label, value]) => (
            <div key={label}>
              <p className="text-xs text-muted-foreground mb-1">{label}</p>
              <p className="text-sm font-medium text-foreground whitespace-pre-line">
                {typeof value === "string" ? (value || "N/A") : formatParty(value as Party)}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {insurers.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
              <Building2 className="h-4 w-4" /> Insurers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {insurers.map((ins, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                  <span className="h-7 w-7 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
                    {ins.letter}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{ins.name}</p>
                    {ins.naic && <p className="text-xs text-muted-foreground">NAIC: {ins.naic}</p>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {coverages.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
              <Table2 className="h-4 w-4" /> Coverage & Limits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {coverages.map((cov, i) => {
                const eff = cov.term_dates?.effective || cov.effective;
                const exp = cov.term_dates?.expiration || cov.expiration;
                const limitsArray = Array.isArray(cov.limits)
                  ? cov.limits
                  : cov.limits
                    ? Object.entries(cov.limits).map(([label, value]) => ({ label, value }))
                    : [];

                return (
                  <div key={i} className="border rounded-lg p-3">
                    <p className="font-semibold text-sm text-foreground mb-1">{cov.type}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs mb-2 text-muted-foreground">
                      {cov.underwriter && <span>Insurer: <span className="text-foreground">{cov.underwriter}</span></span>}
                      {cov.policy_number && <span>Policy: <span className="text-foreground">{cov.policy_number}</span></span>}
                      {eff && <span>Eff: <span className="text-foreground">{eff}</span></span>}
                      {exp && <span>Exp: <span className="text-foreground">{exp}</span></span>}
                    </div>
                    {limitsArray.length > 0 && (
                      <div className="bg-muted/50 rounded p-2 space-y-1">
                        {limitsArray.map((lim, j) => (
                          <div key={j} className="flex justify-between text-xs gap-2">
                            <span className="text-muted-foreground">{lim.label}</span>
                            <span className="font-medium text-foreground shrink-0">{lim.value ? `$${lim.value}` : "—"}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {data.description_section && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
              <FileText className="h-4 w-4" /> Description / Special Provisions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground whitespace-pre-line leading-relaxed">{data.description_section}</p>
          </CardContent>
        </Card>
      )}

      {!hasStructured && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Raw Response</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs whitespace-pre-wrap text-foreground bg-muted/50 rounded p-3 max-h-96 overflow-y-auto">
              {JSON.stringify(data, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
