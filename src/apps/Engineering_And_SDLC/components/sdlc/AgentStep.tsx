import { CheckCircle2, Circle, Loader2, AlertCircle, Info } from "lucide-react";
import { Card, CardContent } from "@/apps/Engineering_And_SDLC/components/ui/card";
import { Badge } from "@/apps/Engineering_And_SDLC/components/ui/badge";
import type { AgentStep as AgentStepType, AgentStatus } from "@/apps/Engineering_And_SDLC/types/sdlc";
import { cn } from "@/apps/Engineering_And_SDLC/lib/utils";

interface AgentStepProps { agent: AgentStepType; stepNumber: number; isLast: boolean; isAdvisory?: boolean; }

const statusConfig: Record<AgentStatus, { icon: React.ReactNode; label: string; className: string }> = {
  pending: { icon: <Circle className="h-5 w-5" />, label: "Pending", className: "text-agent-pending" },
  processing: { icon: <Loader2 className="h-5 w-5 animate-spin" />, label: "Processing", className: "text-agent-processing" },
  completed: { icon: <CheckCircle2 className="h-5 w-5" />, label: "Completed", className: "text-agent-completed" },
  error: { icon: <AlertCircle className="h-5 w-5" />, label: "Error", className: "text-agent-error" },
};

export function AgentStep({ agent, stepNumber, isLast, isAdvisory }: AgentStepProps) {
  const config = statusConfig[agent.status];
  return (
    <div className="relative">
      {!isLast && <div className="absolute left-[27px] top-[88px] h-8 w-0.5 bg-border" />}
      <Card className={cn(
        "border-border bg-card shadow-sm transition-all duration-200",
        agent.status === "processing" && "border-agent-processing/40 ring-2 ring-agent-processing/20 ring-offset-2 ring-offset-background",
        agent.status === "completed" && "border-agent-completed/30 bg-agent-completed/5"
      )}>
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border text-lg",
              agent.status === "pending" && "border-border bg-muted",
              agent.status === "processing" && "border-agent-processing bg-agent-processing/10",
              agent.status === "completed" && "border-agent-completed bg-agent-completed/10",
              agent.status === "error" && "border-agent-error bg-agent-error/10"
            )}>
              <span className={cn("font-bold", config.className)}>{stepNumber}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-semibold text-foreground">{agent.name}</h3>
                {isAdvisory && (
                  <Badge variant="outline" className="text-sm gap-1">
                    <Info className="h-3.5 w-3.5" />
                    Advisory Only
                  </Badge>
                )}
              </div>
              <p className="mt-1.5 text-base text-muted-foreground">{agent.description}</p>
              <div className={cn("mt-4 flex items-center gap-2", config.className)}>
                {config.icon}
                <span className="text-base font-medium">{config.label}</span>
              </div>
              {agent.status === "error" && agent.error && (
                <div className="mt-3 rounded-md bg-destructive/10 p-3 text-base text-destructive">{agent.error}</div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
