import { Card, CardContent, CardHeader, CardTitle } from "@/apps/Engineering_And_SDLC/components/ui/card";
import { AgentStep } from "./AgentStep";
import type { AgentStep as AgentStepType } from "@/apps/Engineering_And_SDLC/types/sdlc";
import { ScrollArea } from "@/apps/Engineering_And_SDLC/components/ui/scroll-area";

interface AgentPipelineProps { agents: AgentStepType[]; }

export function AgentPipeline({ agents }: AgentPipelineProps) {
  return (
    <Card className="h-full flex flex-col border-border bg-card shadow-sm">
      <CardHeader className="border-b border-border bg-card pb-2">
        <CardTitle className="text-xl font-semibold text-foreground">Agent Pipeline</CardTitle>
        <p className="text-sm text-muted-foreground">Sequential agent execution flow</p>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        <ScrollArea className="h-full custom-scrollbar">
          <div className="space-y-5 pr-4">
            {agents.map((agent, index) => (
              <AgentStep key={agent.id} agent={agent} stepNumber={index + 1} isLast={index === agents.length - 1} isAdvisory={agent.id === "quality"} />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
