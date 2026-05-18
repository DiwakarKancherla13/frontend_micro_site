/**
 * API functions for fetching call history and transcripts
 */

import { TranscriptMessage } from "@/apps/Renuity/components/Transcript";
import {
  CallHistoryEntry,
  GetCallHistoryRequest,
  GetCallHistoryResponse,
  GetCallSummaryRequest,
  GetCallSummaryResponse,
  CallSummaryResponse,
} from "./types";

const API_BASE_URL = import.meta.env.VITE_RENUITY_API_BASE_URL || "";

/**
 * API Response Types
 */
interface ConversationHistoryItem {
  role: "assistant" | "user";
  message: string;
  timestamp: string;
}

interface CallResponse {
  call_sid: string | null;
  session_id: string | null;
  call_type: string;
  from_number: string | null;
  to_number: string | null;
  customer_name: string;
  context: string | null;
  start_time: string | null;
  conversation_history: ConversationHistoryItem[];
  collected_info: {
    customer_name: string;
    contact_phone: string;
  };
  status: string;
  completed_at: string;
  recording_duration?: string;
}

interface ApiResponse {
  success: boolean;
  calls: CallResponse[];
  count: number;
  timestamp: string;
}

/**
 * Transforms conversation_history from API to TranscriptMessage format
 */
const transformConversationHistory = (
  conversationHistory: ConversationHistoryItem[]
): TranscriptMessage[] => {
  return conversationHistory.map((item, index) => ({
    id: `${index + 1}`,
    speaker: item.role === "assistant" ? "agent" : "customer",
    message: item.message,
    timestamp: new Date(item.timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  }));
};

/**
 * Extracts purpose from context string
 */
const extractPurposeFromContext = (
  context: string | null | undefined
): string => {
  if (!context || typeof context !== "string") {
    return "";
  }

  try {
    // Handle case where context might be just "string"
    if (context === "string") {
      return "";
    }

    const parsed = JSON.parse(context);
    return parsed.purpose || "";
  } catch {
    return "";
  }
};

/**
 * Transforms API call response to CallHistoryEntry format
 */
const transformCallToHistoryEntry = (
  call: CallResponse
): CallHistoryEntry | null => {
  // Skip entries with missing essential data
  if (!call.call_sid || !call.customer_name) {
    return null;
  }

  // Handle null/undefined values
  const startTime = call.start_time
    ? new Date(call.start_time).toLocaleString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "N/A";

  // Compute duration from completed_at - start_time
  let duration = "";
  if (call.start_time && call.completed_at) {
    const startMs = Date.parse(call.start_time);
    const endMs = Date.parse(call.completed_at);
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
      const totalSeconds = Math.floor((endMs - startMs) / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      const hh = hours.toString().padStart(2, "0");
      const mm = minutes.toString().padStart(2, "0");
      const ss = seconds.toString().padStart(2, "0");
      duration = hours > 0 ? `${hh}:${mm}:${ss}` : `${mm}:${ss}`;
    }
  }

  return {
    id: call.call_sid,
    name: call.customer_name || "Unknown",
    phoneNumber: call.to_number || "",
    timestamp: startTime,
    from_number: call.from_number || "",
    to_number: call.to_number || "",
    purpose: extractPurposeFromContext(call.context),
    transcript: transformConversationHistory(call.conversation_history || []),
    duration,
    turns: (call.conversation_history || []).length,
  };
};

/**
 * Fetches call history from API
 */
export const fetchCallHistory = async (
  params?: GetCallHistoryRequest
): Promise<GetCallHistoryResponse> => {
  // Validate API base URL is configured
  if (!API_BASE_URL) {
    throw new Error(
      "API base URL is not configured. Please check your environment variables."
    );
  }

  const limit = params?.limit || 100;
  const offset = params?.offset || 0;

  try {
    const queryParams = new URLSearchParams({
      limit: limit.toString(),
    });

    const response = await fetch(
      `${API_BASE_URL}/api/calls/completed?${queryParams.toString()}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      let errorMessage = `Failed to fetch call history: ${response.statusText}`;

      try {
        const errorData = await response.json();
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch {
        // If response is not JSON, use default error message
        if (response.status === 404) {
          errorMessage =
            "API endpoint not found. Please check the configuration.";
        } else if (response.status === 500) {
          errorMessage = "Server error. Please try again later.";
        } else if (response.status === 401 || response.status === 403) {
          errorMessage =
            "Authentication failed. Please check your credentials.";
        } else if (response.status >= 400 && response.status < 500) {
          errorMessage = "Invalid request. Please check your input.";
        }
      }

      throw new Error(errorMessage);
    }

    const data: ApiResponse = await response.json();

    if (!data.success) {
      throw new Error("API returned unsuccessful response");
    }

    // Transform API calls to CallHistoryEntry format
    // Filter out null entries (entries with missing essential data)
    const entries = data.calls
      .map(transformCallToHistoryEntry)
      .filter((entry): entry is CallHistoryEntry => entry !== null);

    // Apply pagination
    const paginatedEntries = entries.slice(offset, offset + limit);

    return {
      entries: paginatedEntries,
      total: data.count || entries.length,
      limit,
      offset,
    };
  } catch (err) {
    // Handle network errors and other fetch failures
    if (err instanceof TypeError && err.message.includes("fetch")) {
      // Network error - could be CORS, offline, or server unreachable
      const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
      const isLocalhost =
        API_BASE_URL.includes("localhost") ||
        API_BASE_URL.includes("127.0.0.1");

      let errorMessage: string;

      if (isOffline) {
        errorMessage =
          "You are offline. Please check your internet connection.";
      } else if (isLocalhost) {
        errorMessage =
          "Unable to connect to the server. Please ensure the API server is running.";
      } else {
        errorMessage =
          "Unable to connect to the server. Please check your network connection and try again.";
      }

      throw new Error(errorMessage);
    }

    // Re-throw if it's already an Error with a message
    if (err instanceof Error) {
      throw err;
    }

    // Handle unknown errors
    throw new Error("An unexpected error occurred. Please try again.");
  }
};

/**
 * Fetches transcript for a specific call history entry
 */
export const fetchTranscriptById = async (
  id: string
): Promise<TranscriptMessage[]> => {
  // Validate API base URL is configured
  if (!API_BASE_URL) {
    throw new Error(
      "API base URL is not configured. Please check your environment variables."
    );
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/calls/completed?limit=100`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch transcript: ${response.statusText}`);
    }

    const data: ApiResponse = await response.json();

    if (!data.success) {
      throw new Error("API returned unsuccessful response");
    }

    // Find the call by call_sid
    const call = data.calls.find((c) => c.call_sid === id);

    if (!call) {
      throw new Error(`Call with id ${id} not found`);
    }

    return transformConversationHistory(call.conversation_history);
  } catch (err) {
    if (err instanceof Error) {
      throw err;
    }

    throw new Error("An unexpected error occurred while fetching transcript.");
  }
};

/**
 * Fetches call summary by call_sid
 */
export const fetchCallSummary = async (
  params: GetCallSummaryRequest
): Promise<GetCallSummaryResponse> => {
  // Validate API base URL is configured
  if (!API_BASE_URL) {
    throw new Error(
      "API base URL is not configured. Please check your environment variables."
    );
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/call/${params.callSid}/summary`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      let errorMessage = `Failed to fetch call summary: ${response.statusText}`;

      try {
        const errorData = await response.json();
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch {
        // If response is not JSON, use default error message
        if (response.status === 404) {
          errorMessage =
            "API endpoint not found. Please check the configuration.";
        } else if (response.status === 500) {
          errorMessage = "Server error. Please try again later.";
        } else if (response.status === 401 || response.status === 403) {
          errorMessage =
            "Authentication failed. Please check your credentials.";
        } else if (response.status >= 400 && response.status < 500) {
          errorMessage = "Invalid request. Please check your input.";
        }
      }

      throw new Error(errorMessage);
    }

    const data: CallSummaryResponse = await response.json();

    if (!data.success) {
      throw new Error("API returned unsuccessful response");
    }

    return {
      callSid: params.callSid,
      summary: data,
    };
  } catch (err) {
    // Handle network errors and other fetch failures
    if (err instanceof TypeError && err.message.includes("fetch")) {
      // Network error - could be CORS, offline, or server unreachable
      const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
      const isLocalhost =
        API_BASE_URL.includes("localhost") ||
        API_BASE_URL.includes("127.0.0.1");

      let errorMessage: string;

      if (isOffline) {
        errorMessage =
          "You are offline. Please check your internet connection.";
      } else if (isLocalhost) {
        errorMessage =
          "Unable to connect to the server. Please ensure the API server is running.";
      } else {
        errorMessage =
          "Unable to connect to the server. Please check your network connection and try again.";
      }

      throw new Error(errorMessage);
    }

    // Re-throw if it's already an Error with a message
    if (err instanceof Error) {
      throw err;
    }

    // Handle unknown errors
    throw new Error("An unexpected error occurred. Please try again.");
  }
};

/**
 * Fetches call recording audio by call_sid
 */
export const fetchCallRecording = async (callSid: string): Promise<Blob> => {
  if (!API_BASE_URL) {
    throw new Error(
      "API base URL is not configured. Please check your environment variables."
    );
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/call/${callSid}/recording_audio`,
      {
        method: "GET",
      }
    );

    if (!response.ok) {
      let errorMessage = `Failed to fetch call recording: ${response.statusText}`;

      try {
        const errorData: unknown = await response.json();
        if (
          errorData &&
          typeof errorData === "object" &&
          "message" in (errorData as Record<string, unknown>) &&
          typeof (errorData as Record<string, unknown>).message === "string"
        ) {
          errorMessage = (errorData as Record<string, string>).message;
        } else if (
          errorData &&
          typeof errorData === "object" &&
          "error" in (errorData as Record<string, unknown>) &&
          typeof (errorData as Record<string, unknown>).error === "string"
        ) {
          errorMessage = (errorData as Record<string, string>).error;
        }
      } catch {
        // Ignore JSON parse errors; keep default error message
      }

      throw new Error(errorMessage);
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.startsWith("audio/")) {
      // Still try to read blob, but warn via thrown error for unexpected type
      // Could be e.g., application/octet-stream
    }

    return await response.blob();
  } catch (err) {
    if (err instanceof Error) {
      throw err;
    }
    throw new Error("An unexpected error occurred while fetching recording.");
  }
};