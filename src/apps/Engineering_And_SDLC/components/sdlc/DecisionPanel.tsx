import { Shield, TrendingUp, FileText, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/apps/Engineering_And_SDLC/components/ui/card";
import { Badge } from "@/apps/Engineering_And_SDLC/components/ui/badge";
import { ScrollArea } from "@/apps/Engineering_And_SDLC/components/ui/scroll-area";
import { JsonViewer } from "./JsonViewer";
import { PlainEnglishOutput } from "./PlainEnglishOutput";
import type { AgentStep, RiskLevel, ConfidenceLevel } from "@/apps/Engineering_And_SDLC/types/sdlc";
import { cn } from "@/apps/Engineering_And_SDLC/lib/utils";

interface DecisionPanelProps {
  agents: AgentStep[];
  summary: { riskLevel: RiskLevel | null; confidence: ConfidenceLevel | null; reasoning: string | null; };
}

const riskConfig: Record<RiskLevel, { label: string; className: string; icon: React.ReactNode }> = {
  low: { label: "Low Risk", className: "bg-risk-low/10 text-risk-low border-risk-low/30", icon: <CheckCircle2 className="h-4 w-4" /> },
  medium: { label: "Medium Risk", className: "bg-risk-medium/10 text-risk-medium border-risk-medium/30", icon: <Clock className="h-4 w-4" /> },
  high: { label: "High Risk", className: "bg-risk-high/10 text-risk-high border-risk-high/30", icon: <AlertTriangle className="h-4 w-4" /> },
};

const confidenceConfig: Record<ConfidenceLevel, { label: string; className: string }> = {
  high: { label: "High Confidence", className: "bg-confidence-high/10 text-confidence-high border-confidence-high/30" },
  medium: { label: "Medium Confidence", className: "bg-confidence-medium/10 text-confidence-medium border-confidence-medium/30" },
  low: { label: "Low Confidence", className: "bg-confidence-low/10 text-confidence-low border-confidence-low/30" },
};

export function DecisionPanel({ agents, summary }: DecisionPanelProps) {
  const hasAnyOutput = agents.some((agent) => agent.output !== null);
  const hasSummary = summary.riskLevel || summary.confidence || summary.reasoning;
  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <Card className="flex min-h-[260px] flex-[1.15] flex-col overflow-hidden border-summary-border bg-card shadow-summary">
        <CardHeader className="shrink-0 border-b border-summary-border bg-summary-surface pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-summary-surface-strong text-summary-accent ring-1 ring-summary-border">
              <FileText className="h-5 w-5" />
            </span>
            <CardTitle className="text-xl font-bold tracking-tight text-foreground">Decision Summary</CardTitle>
          </div>
          <p className="text-sm font-medium text-muted-foreground">Leadership View — Plain-English interpretation</p>
        </CardHeader>
        <CardContent className="min-h-0 flex-1 p-0">
          <ScrollArea className="h-full custom-scrollbar">
            <div className="p-4 pr-5">
              {hasSummary ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {summary.riskLevel && (
                      <Badge variant="outline" className={cn("gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold", riskConfig[summary.riskLevel].className)}>
                        {riskConfig[summary.riskLevel].icon}
                        {riskConfig[summary.riskLevel].label}
                      </Badge>
                    )}
                    {summary.confidence && (
                      <Badge variant="outline" className={cn("gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold", confidenceConfig[summary.confidence].className)}>
                        <TrendingUp className="h-4 w-4" />
                        {confidenceConfig[summary.confidence].label}
                      </Badge>
                    )}
                  </div>
                  {summary.reasoning && <PlainEnglishOutput content={summary.reasoning} />}
                </div>
              ) : (
                <div className="flex min-h-[190px] flex-col items-center justify-center rounded-xl border border-dashed border-summary-border bg-card/60 px-5 py-8 text-center">
                  <Shield className="mb-3 h-12 w-12 text-summary-accent/70" />
                  <p className="text-base font-medium text-foreground">Submit a change to receive an AI-powered assessment</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card className="flex-1 flex flex-col min-h-0 border-border bg-card shadow-sm">
        <CardHeader className="border-b border-border bg-card pb-3">
          <CardTitle className="text-xl font-semibold text-foreground">Structured Output</CardTitle>
          <p className="text-base text-muted-foreground">Engineer View — Raw agent responses</p>
        </CardHeader>
        <CardContent className="flex-1 min-h-0">
          <ScrollArea className="h-full custom-scrollbar">
            {hasAnyOutput ? (
              <div className="space-y-4 pr-4">
                {agents.map((agent) => (
                  <JsonViewer key={agent.id} title={agent.name} data={agent.output} defaultOpen={agent.status === "completed"} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="rounded-full bg-muted p-4 mb-4">
                  <FileText className="h-10 w-10 text-muted-foreground/50" />
                </div>
                <p className="text-base font-medium text-foreground mb-1">No Output Yet</p>
                <p className="text-sm text-muted-foreground max-w-[220px]">Agent outputs will appear here as each step completes</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
