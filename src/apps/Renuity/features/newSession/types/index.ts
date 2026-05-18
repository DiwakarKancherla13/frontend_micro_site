/**
 * New Session feature types
 * Request and Response types for New Session APIs
 */

import { TranscriptMessage } from "@/apps/Renuity/components/Transcript";

// Make Call Request
export interface MakeCallRequest {
  phone_number: string;
  customer_name: string;
  prefix: string;
  context: string;
}

// Make Call Response
export interface MakeCallResponse {
  success: boolean;
  call_sid: string;
  status: "initiated";
  message: string;
}

// Get Transcript Request
export interface GetTranscriptRequest {
  phoneNumber: string;
  callId?: string;
}

// Get Transcript Response
export interface GetTranscriptResponse {
  callId: string;
  phoneNumber: string;
  messages: TranscriptMessage[];
  isStreaming: boolean;
}
