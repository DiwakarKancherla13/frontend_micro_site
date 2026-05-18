import { useState } from "react";
import { Button } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/select";
import { AgentWorkflow } from "@/apps/intelligent-pricing-and-risk-orchestration/components/AgentWorkflow";
import { WorkflowProgress } from "@/apps/intelligent-pricing-and-risk-orchestration/components/WorkflowProgress";
import { FileText, Play, RefreshCw } from "lucide-react";
import { useToast } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/use-toast";
import { useWorkflow } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useWorkflow";

const POLICY_SAMPLES = [
  { id: "policy-1", label: "Policy Document 1", path: "/samples/Policy_Document-1.pdf" },
  { id: "policy-2", label: "Policy Document 2", path: "/samples/Policy_Document-2.pdf" },
];
const BILL_SAMPLES = [
  { id: "bill-1", label: "Bill / Invoice 1", path: "/samples/Bill_Invoice-1.pdf" },
  { id: "bill-2", label: "Bill / Invoice 2", path: "/samples/Bill_Invoice-2.pdf" },
];

async function fetchSampleAsFile(path: string, filename: string): Promise<File> {
  const res = await fetch(path);
  const blob = await res.blob();
  return new File([blob], filename, { type: "application/pdf" });
}

export default function UploadPage() {
  const [policyId, setPolicyId] = useState<string>("");
  const [billId, setBillId] = useState<string>("");
  const { toast } = useToast();
  const { status, startWorkflow, reset } = useWorkflow();

  const handleSubmit = async () => {
    const policy = POLICY_SAMPLES.find((p) => p.id === policyId);
    const bill = BILL_SAMPLES.find((b) => b.id === billId);
    if (!policy || !bill) {
      toast({ title: "Missing selection", description: "Please select both documents.", variant: "destructive" });
      return;
    }
    toast({ title: "Processing started", description: "Loading documents..." });
    try {
      const [policyFile, billFile] = await Promise.all([
        fetchSampleAsFile(policy.path, `${policy.label}.pdf`),
        fetchSampleAsFile(bill.path, `${bill.label}.pdf`),
      ]);
      const result = await startWorkflow([policyFile, billFile]);
      if (result.success) {
        toast({ title: "Workflow started", description: "Watch the progress below." });
      } else {
        toast({ title: "Error", description: result.error || "Failed to start workflow", variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to load samples", variant: "destructive" });
    }
  };

  const handleReset = () => { reset(); setPolicyId(""); setBillId(""); };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">File a Claim</h1>
        <p className="text-muted-foreground mt-1">Select a policy and bill document to process your claim</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-elevated p-6">
          <h3 className="font-semibold text-lg mb-4">Policy Document</h3>
          <Select value={policyId} onValueChange={setPolicyId} disabled={status.isRunning}>
            <SelectTrigger className="h-12"><SelectValue placeholder="Select a policy document" /></SelectTrigger>
            <SelectContent>
              {POLICY_SAMPLES.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  <div className="flex items-center gap-2"><FileText className="w-4 h-4 text-primary" />{p.label}</div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="card-elevated p-6">
          <h3 className="font-semibold text-lg mb-4">Bill / Invoice</h3>
          <Select value={billId} onValueChange={setBillId} disabled={status.isRunning}>
            <SelectTrigger className="h-12"><SelectValue placeholder="Select a bill / invoice" /></SelectTrigger>
            <SelectContent>
              {BILL_SAMPLES.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  <div className="flex items-center gap-2"><FileText className="w-4 h-4 text-primary" />{b.label}</div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex justify-end gap-4">
        {(status.completedSteps.length > 0 || status.error) && (
          <Button variant="outline" size="lg" onClick={handleReset} className="gap-2">
            <RefreshCw className="w-4 h-4" />New Claim
          </Button>
        )}
        <Button size="lg" onClick={handleSubmit} disabled={!policyId || !billId || status.isRunning} className="gap-2">
          {status.isRunning ? (
            <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Processing...</>
          ) : (
            <><Play className="w-4 h-4" />Start Processing</>
          )}
        </Button>
      </div>
      <WorkflowProgress status={status} />
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Processing Pipeline</h2>
        <AgentWorkflow status={status} />
      </div>
    </div>
  );
}
