/**
 * Server-Sent Events (SSE) hook for streaming transcript
 * Handles real-time transcript updates via SSE
 */

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { TranscriptMessage } from "@/apps/Renuity/components/Transcript";

export interface TranscriptSSEEvent {
  type: "message" | "error" | "end" | "connected";
  data?: TranscriptMessage | string;
  message?: string;
}

export interface UseTranscriptSSEResult {
  messages: TranscriptMessage[];
  isConnected: boolean;
  isStreaming: boolean;
  error: Error | null;
  connect: () => void;
  disconnect: () => void;
}

/**
 * Hook for streaming transcript via Server-Sent Events
 * @param callId - The call ID to stream transcript for
 * @param phoneNumber - The phone number for the call
 * @param enabled - Whether to start streaming immediately
 */
export const useTranscriptSSE = (
  callId: string | null,
  phoneNumber: string,
  enabled: boolean = false
): UseTranscriptSSEResult => {
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 3;

  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    setIsConnected(false);
    setIsStreaming(false);
  }, []);

  const connect = useCallback(() => {
    if (!callId || !phoneNumber) {
      return;
    }

    // Disconnect existing connection if any
    disconnect();

    try {
      // Construct SSE endpoint
      // In production, replace with actual SSE endpoint
      const sseUrl = `/api/new-session/calls/${callId}/transcript/stream?phoneNumber=${encodeURIComponent(phoneNumber)}`;

      // For development, simulate SSE with EventSource
      // In production, use actual EventSource API
      const eventSource = new EventSource(sseUrl);

      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        setIsConnected(true);
        setIsStreaming(true);
        setError(null);
        reconnectAttempts.current = 0;
        console.log("SSE connection opened");
      };

      eventSource.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);

          // Handle different event types
          if (data.type === "message") {
            const newMessage: TranscriptMessage = {
              id: data.message.id,
              speaker: data.message.speaker,
              message: data.message.message,
              timestamp: data.message.timestamp,
            };

            setMessages((prev) => {
              // Check if message already exists to avoid duplicates
              if (prev.some((msg) => msg.id === newMessage.id)) {
                return prev;
              }
              return [...prev, newMessage];
            });
          } else if (data.type === "error") {
            setError(new Error(data.message || "Unknown error"));
            setIsStreaming(false);
          } else if (data.type === "end") {
            setIsStreaming(false);
            eventSource.close();
          }
        } catch (err) {
          console.error("Error parsing SSE message:", err);
          setError(
            err instanceof Error ? err : new Error("Failed to parse message")
          );
        }
      };

      eventSource.onerror = (event) => {
        console.error("SSE connection error:", event);
        setIsConnected(false);
        setIsStreaming(false);

        // Attempt to reconnect
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current += 1;
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, 1000 * reconnectAttempts.current); // Exponential backoff
        } else {
          setError(
            new Error(
              "Failed to connect to transcript stream. Please try again."
            )
          );
        }
      };
    } catch (err) {
      console.error("Error creating SSE connection:", err);
      setError(
        err instanceof Error ? err : new Error("Failed to establish connection")
      );
      setIsConnected(false);
      setIsStreaming(false);
    }
  }, [callId, phoneNumber, disconnect]);

  // Auto-connect when enabled
  useEffect(() => {
    if (enabled && callId && phoneNumber) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [enabled, callId, phoneNumber, connect, disconnect]);

  // Reset messages when callId changes
  useEffect(() => {
    if (callId) {
      setMessages([]);
      setError(null);
    }
  }, [callId]);

  return {
    messages,
    isConnected,
    isStreaming,
    error,
    connect,
    disconnect,
  };
};

/**
 * Placeholder SSE simulator for development
 * Simulates SSE stream for testing when actual SSE is not available
 */
export const useTranscriptSSESimulator = (
  callId: string | null,
  phoneNumber: string,
  enabled: boolean = false
): UseTranscriptSSEResult => {
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const messageIndexRef = useRef(0);

  // Move sampleMessages outside to make it stable
  const sampleMessages: TranscriptMessage[] = useMemo(
    () => [
      {
        id: "1",
        speaker: "agent",
        message:
          "Hello, thank you for calling Renuit Kitchen Solutions. How can I assist you today?",
        timestamp: "10:00:00",
      },
      {
        id: "2",
        speaker: "customer",
        message:
          "Hi, I'm interested in refacing my kitchen cabinets. Can you tell me more about your services?",
        timestamp: "10:00:15",
      },
      {
        id: "3",
        speaker: "agent",
        message:
          "Absolutely! We specialize in kitchen cabinet refacing. We can transform your existing cabinets with new doors, drawer fronts, and hardware while keeping the original framework. This is a cost-effective and less disruptive alternative to full replacement.",
        timestamp: "10:00:30",
      },
      {
        id: "4",
        speaker: "customer",
        message: "That sounds great. How long does the process usually take?",
        timestamp: "10:01:00",
      },
      {
        id: "5",
        speaker: "agent",
        message:
          "Typically, a kitchen refacing project takes about 3-5 days. The first day is for measurements and preparation, followed by 2-3 days for installation. Your kitchen will remain functional during most of the process.",
        timestamp: "10:01:20",
      },
      {
        id: "6",
        speaker: "customer",
        message: "What types of materials do you offer?",
        timestamp: "10:01:45",
      },
      {
        id: "7",
        speaker: "agent",
        message:
          "We offer a wide variety of materials including solid wood, thermofoil, and premium laminates. We also have various finishes like matte, glossy, and textured options. Would you like to see some samples?",
        timestamp: "10:02:00",
      },
      {
        id: "8",
        speaker: "customer",
        message:
          "Yes, that would be helpful. Can you send someone over to provide a free consultation?",
        timestamp: "10:02:30",
      },
      {
        id: "9",
        speaker: "agent",
        message:
          "Of course! We offer free in-home consultations. I can schedule one for you. What days work best for you?",
        timestamp: "10:02:45",
      },
      {
        id: "10",
        speaker: "customer",
        message:
          "Weekends would be ideal for me. Do you have availability this Saturday or Sunday?",
        timestamp: "10:03:00",
      },
      {
        id: "11",
        speaker: "agent",
        message:
          "Let me check our calendar... Yes, we have availability on Saturday afternoon between 2 PM and 5 PM. Would that work for you?",
        timestamp: "10:03:15",
      },
      {
        id: "12",
        speaker: "customer",
        message: "Perfect! Saturday at 3 PM would be great.",
        timestamp: "10:03:30",
      },
      {
        id: "13",
        speaker: "agent",
        message:
          "Excellent! I've scheduled your consultation for Saturday, March 15th at 3 PM. Our consultant will bring samples and discuss your design preferences. Can I get your address for the appointment?",
        timestamp: "10:03:45",
      },
      {
        id: "14",
        speaker: "customer",
        message: "Sure, it's 1234 Main Street, Springfield.",
        timestamp: "10:04:00",
      },
      {
        id: "15",
        speaker: "agent",
        message:
          "Thank you! I've noted that down. Is there anything specific you'd like our consultant to focus on during the visit?",
        timestamp: "10:04:15",
      },
      {
        id: "16",
        speaker: "customer",
        message:
          "I'd like to explore color options that would work well with my granite countertops.",
        timestamp: "10:04:30",
      },
      {
        id: "17",
        speaker: "agent",
        message:
          "Great! Our consultant will bring a variety of samples that complement different granite patterns. They'll help you find the perfect match for your kitchen.",
        timestamp: "10:04:45",
      },
      {
        id: "18",
        speaker: "customer",
        message:
          "Wonderful! What's the typical price range for a project like this?",
        timestamp: "10:05:00",
      },
      {
        id: "19",
        speaker: "agent",
        message:
          "The cost depends on the size of your kitchen and materials chosen, but typically ranges from $8,000 to $15,000. During the consultation, we'll provide a detailed quote based on your specific needs.",
        timestamp: "10:05:15",
      },
      {
        id: "20",
        speaker: "customer",
        message:
          "That sounds reasonable. I'll wait for the consultation then. Thank you for all the information!",
        timestamp: "10:05:30",
      },
      {
        id: "21",
        speaker: "agent",
        message:
          "You're very welcome! We'll send you a confirmation email with all the details. We look forward to meeting you on Saturday. Have a great day!",
        timestamp: "10:05:45",
      },
    ],
    []
  );

  const disconnect = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsConnected(false);
    setIsStreaming(false);
  }, []);

  const connect = useCallback(() => {
    if (!callId || !phoneNumber) {
      return;
    }

    disconnect();

    setIsConnected(true);
    setIsStreaming(true);
    setError(null);
    messageIndexRef.current = 0;
    setMessages([]);

    // Simulate streaming messages one by one
    intervalRef.current = setInterval(() => {
      if (messageIndexRef.current < sampleMessages.length) {
        const message = sampleMessages[messageIndexRef.current];
        setMessages((prev) => [...prev, message]);
        messageIndexRef.current += 1;
      } else {
        setIsStreaming(false);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    }, 2000); // Simulate message every 2 seconds
  }, [callId, phoneNumber, disconnect, sampleMessages]);

  useEffect(() => {
    if (enabled && callId && phoneNumber) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [enabled, callId, phoneNumber, connect, disconnect]);

  useEffect(() => {
    if (callId) {
      setMessages([]);
      setError(null);
    }
  }, [callId]);

  return {
    messages,
    isConnected,
    isStreaming,
    error,
    connect,
    disconnect,
  };
};
