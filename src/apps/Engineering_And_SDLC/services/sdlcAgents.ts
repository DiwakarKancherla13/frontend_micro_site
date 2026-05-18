import { supabase } from "@/apps/Engineering_And_SDLC/integrations/supabase/client";

export interface AgentResponse {
  success: boolean;
  agentId: string;
  output: Record<string, unknown>;
  error?: string;
}

export async function callRequirementsEngineering(input: string): Promise<AgentResponse> {
  const { data, error } = await supabase.functions.invoke("requirements-engineering", { body: { input } });
  if (error) throw new Error(error.message || "Failed to call Requirements Engineering agent");
  if (data.error) throw new Error(data.error);
  return data as AgentResponse;
}

export async function callQualityAdvisor(
  requirementsOutput: Record<string, unknown>,
  originalInput: string
): Promise<AgentResponse> {
  const { data, error } = await supabase.functions.invoke("quality-advisor", {
    body: { requirementsOutput, originalInput },
  });
  if (error) throw new Error(error.message || "Failed to call Quality Advisor agent");
  if (data.error) throw new Error(data.error);
  return data as AgentResponse;
}

export async function callDeliveryOrchestrator(
  requirementsOutput: Record<string, unknown>,
  qualityOutput: Record<string, unknown>,
  originalInput: string
): Promise<AgentResponse> {
  const { data, error } = await supabase.functions.invoke("delivery-orchestrator", {
    body: { requirementsOutput, qualityOutput, originalInput },
  });
  if (error) throw new Error(error.message || "Failed to call Delivery Orchestrator agent");
  if (data.error) throw new Error(data.error);
  return data as AgentResponse;
}

const HUMAN_READABLE_KEYS = ["response", "message", "text", "content", "answer", "summary", "reasoning"];

function titleCaseKey(key: string): string {
  return key.replace(/[_-]/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\b\w/g, (c) => c.toUpperCase());
}

function parseJsonString(value: string): unknown {
  const trimmed = value.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return value;
  try { return JSON.parse(trimmed); } catch { return value; }
}

function formatPlainEnglish(value: unknown, depth = 0): string {
  if (value === null || value === undefined) return "Not provided";
  if (typeof value === "string") {
    const parsed = parseJsonString(value);
    return parsed === value ? value : formatPlainEnglish(parsed, depth);
  }
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return "None identified";
    return value.map((item) => {
      const f = formatPlainEnglish(item, depth + 1);
      return f.includes("\n") ? f : `• ${f}`;
    }).join("\n");
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== null && v !== undefined);
    if (entries.length === 0) return "No details provided";
    return entries.map(([k, v]) => {
      const f = formatPlainEnglish(v, depth + 1);
      return depth === 0 ? `${titleCaseKey(k)}:\n${f}` : `${titleCaseKey(k)}: ${f}`;
    }).join("\n\n");
  }
  return String(value);
}

export function extractSummary(output: Record<string, unknown>): string {
  for (const key of HUMAN_READABLE_KEYS) {
    if (output[key]) return formatPlainEnglish(output[key]);
  }
  return formatPlainEnglish(output);
}
