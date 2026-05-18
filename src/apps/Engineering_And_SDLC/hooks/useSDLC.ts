import { useState, useCallback } from "react";
import type { SDLCState, AgentStep, ChatMessage, AgentStatus, RiskLevel, ConfidenceLevel } from "@/apps/Engineering_And_SDLC/types/sdlc";
import {
  callRequirementsEngineering,
  callQualityAdvisor,
  callDeliveryOrchestrator,
  extractSummary,
} from "@/apps/Engineering_And_SDLC/services/sdlcAgents";

const AGENT_NAMES: Record<string, string> = {
  requirements: "Requirements Engineering Agent",
  quality: "Quality Advisory Agent",
  delivery: "Delivery Orchestration Agent",
};

const initialAgents: AgentStep[] = [
  { id: "requirements", name: "Requirements Engineering", description: "Analyzes requirement clarity, missing details, and risks", status: "pending", output: null, error: null },
  { id: "quality", name: "Quality Advisory", description: "Assesses delivery risk, testing gaps, and quality concerns", status: "pending", output: null, error: null },
  { id: "delivery", name: "Delivery Orchestration", description: "Decides automated vs manual delivery path", status: "pending", output: null, error: null },
];

const initialState: SDLCState = {
  input: "",
  isProcessing: false,
  agents: initialAgents,
  chatHistory: [],
  summary: { riskLevel: null, confidence: null, reasoning: null },
};

export function useSDLC() {
  const [state, setState] = useState<SDLCState>(initialState);

  const setInput = useCallback((input: string) => setState((p) => ({ ...p, input })), []);

  const addChatMessage = useCallback((message: Omit<ChatMessage, "id" | "timestamp">) => {
    const newMessage: ChatMessage = { ...message, id: crypto.randomUUID(), timestamp: new Date() };
    setState((p) => ({ ...p, chatHistory: [...p.chatHistory, newMessage] }));
    return newMessage;
  }, []);

  const updateAgentStatus = useCallback((agentId: string, status: AgentStatus, output?: Record<string, unknown>, error?: string) => {
    setState((p) => ({
      ...p,
      agents: p.agents.map((a) => (a.id === agentId ? { ...a, status, output: output ?? a.output, error: error ?? a.error } : a)),
    }));
  }, []);

  const updateSummary = useCallback((summary: Partial<SDLCState["summary"]>) => {
    setState((p) => ({ ...p, summary: { ...p.summary, ...summary } }));
  }, []);

  const submitChange = useCallback(async () => {
    if (!state.input.trim()) return;
    const originalInput = state.input;

    addChatMessage({ type: "user", content: originalInput });
    setState((p) => ({ ...p, isProcessing: true, input: "" }));
    setState((p) => ({
      ...p,
      agents: p.agents.map((a) => ({ ...a, status: "pending" as AgentStatus, output: null, error: null })),
      summary: { riskLevel: null, confidence: null, reasoning: null },
    }));

    try {
      updateAgentStatus("requirements", "processing");
      const reqResponse = await callRequirementsEngineering(originalInput);
      updateAgentStatus("requirements", "completed", reqResponse.output);
      addChatMessage({ type: "agent", content: extractSummary(reqResponse.output), agentId: "requirements", agentName: AGENT_NAMES.requirements });

      updateAgentStatus("quality", "processing");
      const qualityResponse = await callQualityAdvisor(reqResponse.output, originalInput);
      updateAgentStatus("quality", "completed", qualityResponse.output);
      addChatMessage({ type: "agent", content: extractSummary(qualityResponse.output), agentId: "quality", agentName: AGENT_NAMES.quality });

      updateAgentStatus("delivery", "processing");
      const deliveryResponse = await callDeliveryOrchestrator(reqResponse.output, qualityResponse.output, originalInput);
      updateAgentStatus("delivery", "completed", deliveryResponse.output);
      addChatMessage({ type: "agent", content: extractSummary(deliveryResponse.output), agentId: "delivery", agentName: AGENT_NAMES.delivery });

      const deliveryOutput = deliveryResponse.output;
      updateSummary({
        riskLevel: extractRiskLevel(deliveryOutput),
        confidence: extractConfidence(deliveryOutput),
        reasoning: extractSummary(deliveryOutput),
      });
    } catch (error) {
      console.error("SDLC Pipeline error:", error);
      setState((p) => {
        const processing = p.agents.find((a) => a.status === "processing");
        if (!processing) return p;
        return {
          ...p,
          agents: p.agents.map((a) =>
            a.id === processing.id
              ? { ...a, status: "error" as AgentStatus, error: error instanceof Error ? error.message : "Unknown error" }
              : a
          ),
        };
      });
      addChatMessage({ type: "system", content: `Error: ${error instanceof Error ? error.message : "An unexpected error occurred"}` });
    } finally {
      setState((p) => ({ ...p, isProcessing: false }));
    }
  }, [state.input, addChatMessage, updateAgentStatus, updateSummary]);

  const reset = useCallback(() => setState(initialState), []);

  return { state, setInput, submitChange, reset, updateAgentStatus, addChatMessage };
}

function extractRiskLevel(output: Record<string, unknown>): RiskLevel | null {
  const s = JSON.stringify(output).toLowerCase();
  if (s.includes("high risk") || s.includes("high-risk")) return "high";
  if (s.includes("medium risk") || s.includes("medium-risk") || s.includes("moderate")) return "medium";
  if (s.includes("low risk") || s.includes("low-risk")) return "low";
  return null;
}

function extractConfidence(output: Record<string, unknown>): ConfidenceLevel | null {
  const s = JSON.stringify(output);
  const pct = s.match(/(\d{1,3})%/);
  if (pct) {
    const v = parseInt(pct[1], 10);
    if (v >= 80) return "high";
    if (v >= 50) return "medium";
    return "low";
  }
  const dec = s.match(/confidence[:\s]+(\d+\.?\d*)/i);
  if (dec) {
    const v = parseFloat(dec[1]);
    const n = v <= 1 ? v * 100 : v;
    if (n >= 80) return "high";
    if (n >= 50) return "medium";
    return "low";
  }
  return null;
}
