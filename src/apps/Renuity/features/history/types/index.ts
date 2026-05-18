/**
 * History feature types
 * Request and Response types for History APIs
 */

import { TranscriptMessage } from "@/apps/Renuity/components/Transcript";

// Call History Entry
export interface CallHistoryEntry {
  id: string;
  name: string;
  phoneNumber: string;
  timestamp: string;
  from_number: string;
  to_number: string;
  purpose: string;
  transcript: TranscriptMessage[];
  duration: string;
  turns: number;
}

// Get Call History Request
export interface GetCallHistoryRequest {
  // Optional filters
  limit?: number;
  offset?: number;
}

// Get Call History Response
export interface GetCallHistoryResponse {
  entries: CallHistoryEntry[];
  total: number;
  limit: number;
  offset: number;
}

// Get Transcript Request
export interface GetTranscriptRequest {
  callId: string;
}

// Get Transcript Response
export interface GetTranscriptResponse {
  callId: string;
  transcript: TranscriptMessage[];
}

// Call Summary Response
export interface CallSummaryResponse {
  success: boolean;
  call_sid: string;
  customer_name: string;
  call_type: string;
  duration: string;
  conversation: Array<{
    role: "assistant" | "user";
    message: string;
    timestamp: string;
  }>;
  summary: string;
  key_points: string[];
  outcome: string;
  timestamp: string;
}

// Get Call Summary Request
export interface GetCallSummaryRequest {
  callSid: string;
}

// Get Call Summary Response
export interface GetCallSummaryResponse {
  callSid: string;
  summary: CallSummaryResponse;
}
