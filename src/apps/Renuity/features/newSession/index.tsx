"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import SessionHeader from "./components/SessionHeader";
import SessionForm from "./components/SessionForm";
// import Transcript from "@/apps/Renuity/components/Transcript";
import { useMakeCall } from "./store/useNewSession";
// import { useTranscriptSSESimulator } from "./store/useTranscriptSSE";
import { MakeCallRequest } from "./types";
import { useToast } from "@/apps/Renuity/shadcn/hooks/use-toast";
import { Button } from "@/apps/Renuity/shadcn/components/ui/button";

const NewSession: React.FC = () => {
  const [phoneNumber, setPhoneNumber] = React.useState("");
  // const [customerName, setCustomerName] = React.useState("");
  // const [callSid, setCallSid] = React.useState<string | null>(null);
  const [isCallActive, setIsCallActive] = React.useState(false);
  const [isInitiating, setIsInitiating] = React.useState(false);
  const [formKey, setFormKey] = React.useState(0);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  const { toast } = useToast();
  const makeCallMutation = useMakeCall();

  // Cleanup timer on unmount
  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Commented out SSE for streaming transcript in real-time
  // In production, replace useTranscriptSSESimulator with useTranscriptSSE
  // const {
  //   messages: transcriptMessages,
  //   isStreaming,
  //   isConnected,
  //   error: transcriptError,
  // } = useTranscriptSSESimulator(
  //   callSid,
  //   phoneNumber,
  //   isCallActive && !!callSid && !!phoneNumber
  // );

  const handleStartCall = async (data: MakeCallRequest) => {
    setPhoneNumber(data.phone_number);
    // setCustomerName(data.customer_name);
    setIsCallActive(true);
    setIsInitiating(true);

    try {
      await makeCallMutation.mutateAsync(data);
      // setCallSid(result.call_sid);

      // Clear any existing timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // After 10 seconds, change from "Initiating call" to "We have initiated the call"
      timerRef.current = setTimeout(() => {
        setIsInitiating(false);
        timerRef.current = null;
      }, 10000);
    } catch (error) {
      console.error("Failed to make call:", error);
      setIsCallActive(false);
      setIsInitiating(false);

      // Show error toast
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to make call. Please try again.";

      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    }
  };

  const handleResetForm = () => {
    // Clear any running timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsCallActive(false);
    setIsInitiating(false);
    setPhoneNumber("");
    // setCustomerName("");
    // setCallSid(null);
    setFormKey((prev) => prev + 1); // Force form remount to reset its state
  };

  // React.useEffect(() => {
  //   if (transcriptError) {
  //     console.error("Transcript stream error:", transcriptError);
  //   }
  // }, [transcriptError]);

  return (
    <div className="flex flex-col h-full bg-background">
      <SessionHeader phoneNumber={phoneNumber} isCallActive={isCallActive} />

      <div className="flex-1 relative overflow-hidden min-h-0">
        <AnimatePresence mode="wait">
          {!isCallActive && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 flex items-center justify-center p-6"
            >
              <SessionForm
                key={formKey}
                onSubmit={handleStartCall}
                isSubmitting={makeCallMutation.isPending}
              />
            </motion.div>
          )}

          {/* Commented out transcript display - will be available in history tab */}
          {/* {isCallActive && showTranscript && (
            <motion.div
              key="transcript"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="h-full flex flex-col p-6"
            >
              <div className="flex-1 overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                <Transcript
                  messages={transcriptMessages}
                  isStreaming={isStreaming && isConnected}
                />
              </div>
            </motion.div>
          )} */}

          {isCallActive && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center p-6"
            >
              <div className="flex flex-col items-center gap-3 max-w-md w-full">
                {isInitiating && (
                  <div className="w-8 h-8 border-[3px] border-primary border-t-transparent rounded-full animate-spin" />
                )}
                <p className="text-sm text-muted-foreground text-center">
                  {isInitiating
                    ? "Initiating call"
                    : "We have initiated the call, the call should be in progress"}
                </p>
                {!isInitiating && (
                  <Button
                    onClick={handleResetForm}
                    size="lg"
                    className="w-full mt-4"
                  >
                    Start a new call
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default NewSession;
