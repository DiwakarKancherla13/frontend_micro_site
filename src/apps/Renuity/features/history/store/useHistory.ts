/**
 * History React Query hooks
 * Handles all data fetching for History feature
 */

import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import {
  fetchCallHistory,
  fetchCallSummary,
  fetchTranscriptById,
  fetchCallRecording,
} from "../api";
import {
  GetCallHistoryRequest,
  GetTranscriptRequest,
  GetTranscriptResponse,
} from "../types";

/**
 * Function to fetch transcript by call ID
 */
const fetchTranscript = async (
  params: GetTranscriptRequest
): Promise<GetTranscriptResponse> => {
  const transcript = await fetchTranscriptById(params.callId);

  return {
    callId: params.callId,
    transcript,
  };
};

/**
 * React Query hook for fetching call history
 */
export const useCallHistory = (params?: GetCallHistoryRequest) => {
  // Create a stable query key by serializing params
  const queryKey = React.useMemo(
    () => ["history", "calls", params?.limit, params?.offset],
    [params?.limit, params?.offset]
  );

  return useQuery({
    queryKey,
    queryFn: () => fetchCallHistory(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

/**
 * React Query hook for fetching transcript by call ID
 */
export const useCallTranscript = (callId: string, enabled = true) => {
  return useQuery({
    queryKey: ["history", "transcript", callId],
    queryFn: () => fetchTranscript({ callId }),
    enabled: enabled && !!callId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * React Query hook for fetching call summary by call_sid
 */
export const useCallSummary = (callSid: string, enabled = true) => {
  return useQuery({
    queryKey: ["history", "summary", callSid],
    queryFn: () => fetchCallSummary({ callSid }),
    enabled: enabled && !!callSid,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * React Query hook for fetching call recording by call_sid
 */
export const useCallRecording = (callSid: string, enabled = true) => {
  return useQuery({
    queryKey: ["history", "recording", callSid],
    queryFn: () => fetchCallRecording(callSid),
    enabled: enabled && !!callSid,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
