import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Message } from "../types";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage = ({ message }: ChatMessageProps) => {
  const isBot = message.sender === "bot";

  return (
    <div className={cn("flex gap-3 mb-4 animate-message-in group", !isBot && "flex-row-reverse")}>
      <Avatar
        className={cn(
          "h-9 w-9 border-2 flex-shrink-0 shadow-sm transition-transform group-hover:scale-105",
          isBot
            ? "border-green-500 bg-green-500"
            : "border-slate-400 bg-slate-600",
        )}
      >
        <AvatarFallback className={isBot ? "bg-green-500" : "bg-slate-600"}>
          {isBot ? (
            <Bot className="h-5 w-5 text-white" />
          ) : (
            <User className="h-5 w-5 text-white" />
          )}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col gap-1 max-w-[70%]">
        <div
          className={cn(
            "rounded-2xl px-4 py-3 shadow-sm transition-all group-hover:shadow-md",
            isBot
              ? "bg-white text-gray-900 rounded-tl-sm border border-gray-200"
              : "bg-gradient-to-br from-green-500 to-green-600 text-white rounded-tr-sm shadow-md",
          )}
        >
          <div
            className={cn(
              "text-sm leading-relaxed prose prose-sm max-w-none",
              isBot ? "prose-slate" : "prose-invert",
            )}
          >
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="mb-2 last:mb-0 text-gray-900">{children}</p>,
                ul: ({ children }) => <ul className="list-disc ml-4 mb-2 space-y-1">{children}</ul>,
                ol: ({ children }) => (
                  <ol className="list-decimal ml-4 mb-2 space-y-1">{children}</ol>
                ),
                li: ({ children }) => <li className="mb-0.5">{children}</li>,
                strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                code: ({ children }) => (
                  <code
                    className={cn(
                      "px-1.5 py-0.5 rounded text-xs font-mono",
                      isBot ? "bg-gray-100 text-gray-900" : "bg-white/20 text-white",
                    )}
                  >
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre
                    className={cn(
                      "p-3 rounded-lg overflow-x-auto my-2 text-xs font-mono",
                      isBot ? "bg-gray-100 text-gray-900" : "bg-white/20 text-white",
                    )}
                  >
                    {children}
                  </pre>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        </div>
        <span
          className={cn(
            "text-xs px-1 opacity-0 group-hover:opacity-100 transition-opacity",
            isBot ? "text-gray-500 text-left" : "text-gray-500 text-right",
          )}
        >
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
};
