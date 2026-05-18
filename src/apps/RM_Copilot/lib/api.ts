const API_URL = "https://agent-prod.studio.lyzr.ai/v3/inference/chat/";

export interface ApiConfig {
  apiKey: string;
  agentId: string;
}

export function getApiConfig(): ApiConfig {
  return {
    apiKey:
      localStorage.getItem("RM_Copilot_Api_Key") ||
      "sk-default-DtkI9RIgsWVCLOd5rLgXMzf7IpqzonYH",
    agentId: localStorage.getItem("rm_agent_id") || "69750ede1b6268d7b9515c22",
  };
}

export function saveApiConfig(config: ApiConfig) {
  localStorage.setItem("RM_Copilot_Api_Key", config.apiKey);
  localStorage.setItem("rm_agent_id", config.agentId);
}

export async function queryAgent(message: string): Promise<string> {
  const config = getApiConfig();

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey,
    },
    body: JSON.stringify({
      user_id: "sujal.mahalaha@firstsource.com",
      agent_id: config.agentId,
      session_id: `${config.agentId}-heffrvsjkdf`,
      message,
    }),
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  return data?.response || JSON.stringify(data, null, 2);
}
