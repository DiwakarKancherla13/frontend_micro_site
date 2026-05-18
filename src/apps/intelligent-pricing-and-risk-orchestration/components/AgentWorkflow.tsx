import { CheckCircle, CircleDot, ArrowDown, Database, AlertTriangle, Loader2, GitBranch } from "lucide-react";
import { cn } from "@/apps/intelligent-pricing-and-risk-orchestration/lib/utils";
import { WorkflowStatus } from "@/apps/intelligent-pricing-and-risk-orchestration/types/workflow";

type StepStatus = "pending" | "active" | "completed" | "failed";

interface AgentWorkflowProps { status?: WorkflowStatus; }

function getStepStatus(stepName: string, status?: WorkflowStatus): StepStatus {
  if (!status) return "pending";
  const step = status.steps.find(s => s.step === stepName);
  if (step) return step.status;
  if (status.completedSteps.includes(stepName)) return "completed";
  if (status.failedSteps.includes(stepName)) return "failed";
  if (status.isRunning && status.currentStep) {
    const currentStepLower = status.currentStep.toLowerCase();
    const stepKeywords: Record<string, string[]> = {
      'upload': ['upload', 'preparing'],
      'extraction': ['extraction', 'extracting', 'data extraction'],
      'validation': ['validation', 'validating'],
      'riskDetection': ['risk', 'analyzing risk'],
      'dataInsertion': ['insertion', 'processing data', 'data insertion'],
      'apiCalls': ['inserting claim', 'updating invoice', 'api'],
    };
    const keywords = stepKeywords[stepName] || [];
    if (keywords.some(kw => currentStepLower.includes(kw))) return "active";
  }
  return "pending";
}

function StepBlock({ label, stepName, status, result, isHighlighted = false, className = "" }: {
  label: string; stepName?: string; status?: WorkflowStatus;
  result?: Record<string, unknown>; isHighlighted?: boolean; className?: string;
}) {
  const nodeStatus = stepName ? getStepStatus(stepName, status) : "pending";
  const getIcon = () => {
    if (nodeStatus === "active") return <Loader2 className="w-5 h-5 animate-spin text-accent" />;
    if (nodeStatus === "completed") return <CheckCircle className="w-5 h-5 text-success" />;
    if (nodeStatus === "failed") return <AlertTriangle className="w-5 h-5 text-destructive" />;
    return <CircleDot className="w-5 h-5 text-muted-foreground" />;
  };
  const getStatusStyles = () => {
    switch (nodeStatus) {
      case "completed": return "border-success bg-success/10";
      case "active": return "border-accent bg-accent/10 shadow-lg shadow-accent/20";
      case "failed": return "border-destructive bg-destructive/10";
      default: return isHighlighted ? "border-accent/50 bg-accent/5" : "border-border bg-card";
    }
  };
  return (
    <div className={cn("border-2 rounded-lg p-4 transition-all duration-300 w-full", getStatusStyles(), nodeStatus === "active" && "animate-pulse", className)}>
      <div className="flex items-center gap-3">
        {getIcon()}
        <span className={cn("font-medium transition-colors duration-300",
          nodeStatus === "completed" && "text-success",
          nodeStatus === "active" && "text-accent",
          nodeStatus === "failed" && "text-destructive")}>
          {label}
        </span>
      </div>
      {result && Object.keys(result).length > 0 && (
        <div className="mt-3 p-3 bg-muted/50 rounded text-xs font-mono overflow-auto max-h-40">
          <pre className="whitespace-pre-wrap break-words">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

function VerticalConnector({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center py-2">
      <div className="w-0.5 h-4 bg-border" />
      {label && <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded my-1">{label}</span>}
      <ArrowDown className="w-4 h-4 text-muted-foreground" />
    </div>
  );
}

function BranchIndicator({ leftLabel, rightLabel, activeLeft, activeRight }: {
  leftLabel: string; rightLabel: string; activeLeft?: boolean; activeRight?: boolean;
}) {
  return (
    <div className="flex items-center justify-center gap-4 py-4">
      <div className={cn("px-3 py-1.5 rounded-full text-xs font-mono border transition-all",
        activeLeft ? "border-success bg-success/20 text-success" : "border-muted-foreground/30 bg-muted/30 text-muted-foreground")}>
        {leftLabel}
      </div>
      <span className="text-muted-foreground">|</span>
      <div className={cn("px-3 py-1.5 rounded-full text-xs font-mono border transition-all",
        activeRight ? "border-success bg-success/20 text-success" : "border-muted-foreground/30 bg-muted/30 text-muted-foreground")}>
        {rightLabel}
      </div>
    </div>
  );
}

function ApiCallBadge({ label, isCompleted = false, isFailed = false }: { label: string; isCompleted?: boolean; isFailed?: boolean; }) {
  return (
    <div className={cn("inline-flex items-center gap-2 border rounded-lg px-3 py-2 text-sm transition-all duration-300",
      isCompleted ? "border-success bg-success/10 text-success" :
      isFailed ? "border-destructive bg-destructive/10 text-destructive" :
      "border-muted-foreground/30 bg-muted/50 text-muted-foreground")}>
      <Database className="w-4 h-4" />
      {label}
      {isCompleted && <CheckCircle className="w-4 h-4" />}
    </div>
  );
}

export function AgentWorkflow({ status }: AgentWorkflowProps) {
  const providerType = status?.finalResult?.providerType;
  const riskLevel = status?.finalResult?.riskLevel;
  const isPartnerPath = providerType === 'PARTNER';
  const isNonPartnerPath = providerType === 'NON_PARTNER';
  const isRunning = status?.isRunning;
  const currentStep = status?.currentStep;

  const getStepResult = (stepName: string): Record<string, unknown> | undefined => {
    return status?.steps.find(s => s.step === stepName)?.result;
  };

  return (
    <div className="card-elevated p-6">
      <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
        <GitBranch className="w-5 h-5 text-primary" />
        Processing Pipeline
        {isRunning && (
          <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full ml-2 animate-pulse flex items-center gap-1">
            <Loader2 className="w-3 h-3 animate-spin" />
            {currentStep || 'Processing...'}
          </span>
        )}
      </h3>
      <div className="flex flex-col items-center max-w-2xl mx-auto space-y-1">
        <StepBlock label="File Upload" stepName="upload" status={status} />
        <VerticalConnector />
        <StepBlock label="Policy-Data Extraction Agent" stepName="extraction" status={status} result={getStepResult('extraction')} />
        <VerticalConnector label="provider_type check" />
        <BranchIndicator leftLabel="PARTNER" rightLabel="NON_PARTNER" activeLeft={isPartnerPath} activeRight={isNonPartnerPath} />
        <StepBlock
          label={isPartnerPath ? "Policy-Partner Data Validation Agent" : isNonPartnerPath ? "Policy-Non-Partner Data Validation Agent" : "Data Validation Agent"}
          stepName="validation" status={status} result={getStepResult('validation')} isHighlighted={!!providerType}
        />
        <VerticalConnector label="if valid = true" />
        <StepBlock
          label={isPartnerPath ? "Policy-Partner Risk Detection Agent" : isNonPartnerPath ? "Policy-Non-Partner Risk Detection Agent" : "Risk Detection Agent"}
          stepName="riskDetection" status={status} result={getStepResult('riskDetection')} isHighlighted={!!providerType}
        />
        <VerticalConnector label="risk_level check" />
        <BranchIndicator leftLabel="HIGH Risk" rightLabel="LOW/MEDIUM Risk" activeLeft={riskLevel === 'HIGH'} activeRight={riskLevel === 'LOW'} />
        <StepBlock
          label={(() => {
            if (isPartnerPath && riskLevel === 'HIGH') return "Partner-High-Risk-Data-Insertion-Agent";
            if (isPartnerPath && riskLevel === 'LOW') return "Partner-Low-Risk-Data-Insertion-Agent";
            if (isNonPartnerPath && riskLevel === 'HIGH') return "Non-Partner-High-Risk-Data-Insertion-Agent";
            if (isNonPartnerPath && riskLevel === 'LOW') return "Non-Partner-Low-Risk-Data-Insertion-Agent";
            return "Data Insertion Agent";
          })()}
          stepName="dataInsertion" status={status} result={getStepResult('dataInsertion')} isHighlighted={!!riskLevel}
        />
        <VerticalConnector label="API Operations" />
        <div className={cn("border-2 rounded-lg p-4 w-full transition-all duration-300",
          getStepStatus('apiCalls', status) === 'completed' ? "border-success bg-success/10" :
          getStepStatus('apiCalls', status) === 'active' ? "border-accent bg-accent/10 animate-pulse" :
          "border-border bg-card")}>
          <div className="flex items-center gap-3 mb-3">
            {getStepStatus('apiCalls', status) === 'completed' ? <CheckCircle className="w-5 h-5 text-success" /> :
             getStepStatus('apiCalls', status) === 'active' ? <Loader2 className="w-5 h-5 animate-spin text-accent" /> :
             <Database className="w-5 h-5 text-muted-foreground" />}
            <span className="font-medium">API Operations</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <ApiCallBadge label="Claims POST" isCompleted={status?.finalResult?.claimInserted} />
            {(isPartnerPath || !providerType) && (
              <ApiCallBadge label="Invoice PUT" isCompleted={status?.finalResult?.invoiceUpdated} />
            )}
          </div>
          {status?.finalResult?.invoiceStatus && (
            <div className={cn("mt-3 text-sm px-3 py-1.5 rounded inline-block",
              status.finalResult.invoiceStatus === 'Approved' ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive")}>
              Invoice Status: {status.finalResult.invoiceStatus}
            </div>
          )}
          {isNonPartnerPath && (
            <p className="text-xs text-muted-foreground mt-2 italic">
              Note: Non-Partner claims do not update invoices
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
