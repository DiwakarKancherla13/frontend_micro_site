"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/apps/Renuity/shadcn/lib/utils";

export interface TranscriptMessage {
  id: string;
  speaker: "agent" | "customer";
  message: string;
  timestamp: string;
}

interface TranscriptProps {
  messages: TranscriptMessage[];
  isStreaming?: boolean;
  className?: string;
}

const Transcript: React.FC<TranscriptProps> = ({
  messages,
  isStreaming = false,
  className,
}) => {
  const [displayedMessages, setDisplayedMessages] = React.useState<
    TranscriptMessage[]
  >([]);
  const [currentMessageIndex, setCurrentMessageIndex] = React.useState(0);

  React.useEffect(() => {
    if (messages.length === 0) return;

    // Reset when messages change
    setDisplayedMessages([]);
    setCurrentMessageIndex(0);
  }, [messages.length]);

  React.useEffect(() => {
    if (currentMessageIndex < messages.length) {
      const timer = setTimeout(() => {
        setDisplayedMessages((prev) => [
          ...prev,
          messages[currentMessageIndex],
        ]);
        setCurrentMessageIndex((prev) => prev + 1);
      }, 300); // Delay between messages for streaming effect

      return () => clearTimeout(timer);
    }
  }, [currentMessageIndex, messages]);

  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayedMessages]);

  return (
    <div
      ref={scrollRef}
      className={cn(
        "flex flex-col gap-4 h-full overflow-y-auto px-4 py-6 bg-muted/30",
        className
      )}
    >
      <AnimatePresence mode="popLayout">
        {displayedMessages.map((message, index) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className={cn(
              "flex flex-col gap-2 max-w-[80%]",
              message.speaker === "agent"
                ? "self-end items-end"
                : "self-start items-start"
            )}
          >
            <div
              className={cn(
                "px-4 py-3 rounded-lg shadow-sm",
                message.speaker === "agent"
                  ? "bg-primary text-primary-foreground rounded-br-none"
                  : "bg-white border border-border text-foreground rounded-bl-none"
              )}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {message.message}
              </p>
            </div>
            <span className="text-xs text-muted-foreground px-2">
              {message.speaker === "agent" ? "Agent" : "Customer"} •{" "}
              {message.timestamp}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
      {isStreaming && currentMessageIndex < messages.length && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex items-center gap-2 text-sm text-muted-foreground px-4"
        >
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span>Agent is typing...</span>
        </motion.div>
      )}
    </div>
  );
};

export default Transcript;
