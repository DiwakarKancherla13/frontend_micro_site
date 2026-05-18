"use client";

import * as React from "react";
import { cn } from "@/apps/Renuity/shadcn/lib/utils";
import { TranscriptMessage } from "./Transcript";

interface TranscriptStaticProps {
  messages: TranscriptMessage[];
  className?: string;
}

const TranscriptStatic: React.FC<TranscriptStaticProps> = ({
  messages,
  className,
}) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div
      ref={scrollRef}
      className={cn(
        "flex flex-col gap-4 h-full overflow-y-auto px-4 py-6 bg-muted/30",
        className
      )}
    >
      {messages.map((message) => (
        <div
          key={message.id}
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
        </div>
      ))}
    </div>
  );
};

export default TranscriptStatic;
