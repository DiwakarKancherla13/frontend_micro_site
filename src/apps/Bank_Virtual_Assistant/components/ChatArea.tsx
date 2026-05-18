import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import type { Message } from "../types";
import { Bot, Loader2, Sparkles } from "lucide-react";

interface ChatAreaProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
}

export const ChatArea = ({ messages, onSendMessage, isLoading = false }: ChatAreaProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-slide-down {
          animation: slideDown 0.4s ease-out forwards;
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }

        .chat-header-shadow {
          box-shadow: 0 2px 8px rgba(0, 134, 79, 0.08);
        }
      `}</style>

      {/* Enhanced Chat Header */}
      <div className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between chat-header-shadow animate-slide-down">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
              <Bot className="h-5 w-5 bg-green-500 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900">Bank Assistant</span>
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <p className="text-xs text-slate-600">AI-powered banking support</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-6 chat-scrollbar">
        <div ref={scrollRef} className="max-w-4xl mx-auto space-y-1">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center animate-fade-in-up">
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center shadow-lg">
                  <Bot className="h-10 w-10 text-primary" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-md">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Welcome to Bank's Banking Assistant
              </h3>
              <p className="text-slate-600 max-w-md text-sm leading-relaxed mb-6">
                Your intelligent banking companion. Ask me about accounts, transactions, payments,
                or any banking services.
              </p>
              <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                {[
                  "Check my balance",
                  "Recent transactions",
                  "Transfer money",
                  "Account details",
                ].map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => onSendMessage(suggestion)}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-full text-sm text-slate-700 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all shadow-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isLoading && (
                <div className="flex items-start gap-3 mb-4 animate-message-in">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-sm border-2 border-primary">
                    <Bot className="h-5 w-5 text-white" />
                  </div>
                  <div className="max-w-[70%] rounded-2xl rounded-tl-sm px-4 py-3 bg-slate-100 shadow-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      <span className="text-sm">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <ChatInput onSendMessage={onSendMessage} />
    </div>
  );
};
