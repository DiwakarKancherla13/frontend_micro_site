export type AgentStatus = "pending" | "processing" | "completed" | "error";
export type RiskLevel = "low" | "medium" | "high";
export type ConfidenceLevel = "high" | "medium" | "low";
export type DeliveryDecision = "auto-deploy" | "human-review" | null;

export interface AgentStep {
  id: string;
  name: string;
  description: string;
  status: AgentStatus;
  output: Record<string, unknown> | null;
  error: string | null;
}

export interface ChatMessage {
  id: string;
  type: "user" | "agent" | "system";
  content: string;
  timestamp: Date;
  agentName?: string;
  agentId?: string;
}

export interface SDLCState {
  input: string;
  isProcessing: boolean;
  agents: AgentStep[];
  chatHistory: ChatMessage[];
  summary: {
    riskLevel: RiskLevel | null;
    confidence: ConfidenceLevel | null;
    reasoning: string | null;
  };
}
