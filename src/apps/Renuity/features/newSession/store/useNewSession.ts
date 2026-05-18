/**
 * New Session React Query hooks
 * Handles all data fetching for New Session feature
 */

import { useMutation } from "@tanstack/react-query";
import { MakeCallRequest, MakeCallResponse } from "../types";
import { makeCall } from "../api";

/**
 * React Query mutation for making a call
 */
export const useMakeCall = () => {
  return useMutation<MakeCallResponse, Error, MakeCallRequest>({
    mutationFn: (params: MakeCallRequest) => makeCall(params),
    onError: (error) => {
      // Error will be handled in the component where the mutation is called
      // This allows for component-specific error handling
      console.error("Make call error:", error);
    },
  });
};
