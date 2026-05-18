import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Paperclip, Smile } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export const ChatInput = ({ onSendMessage, disabled = false }: ChatInputProps) => {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 bg-white shadow-lg">
      <div className="flex gap-3 items-center max-w-4xl mx-auto">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-slate-400 hover:text-green-600 hover:bg-green-50 transition-all rounded-full flex-shrink-0"
          title="Attach file"
        >
          <Paperclip className="h-5 w-5" />
        </Button>

        <div className="flex-1 relative rounded-full border-2 border-slate-200 focus-within:border-green-500 transition-all bg-slate-50 focus-within:bg-white">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message here..."
            className="border-0 bg-transparent text-slate-900 focus-visible:ring-0 focus-visible:ring-offset-0 pl-4 pr-12 h-12 placeholder:text-slate-400 rounded-full"
            disabled={disabled}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e as any);
              }
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-green-600 hover:bg-green-50 transition-all rounded-full h-8 w-8"
            title="Add emoji"
          >
            <Smile className="h-4 w-4" />
          </Button>
        </div>

        {/* Send button - moved outside input container to prevent clipping */}
        <Button
          type="submit"
          size="icon"
          className="bg-green-500 hover:bg-green-600 text-white rounded-full h-12 w-12 shadow-lg hover:shadow-xl transition-all flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          disabled={disabled || !message.trim()}
          title="Send message"
        >
          <Send className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex items-center justify-center gap-2 mt-3 text-xs text-slate-500">
        <span>Press Enter to send</span>
        <span className="text-slate-300">•</span>
        <span>Shift + Enter for new line</span>
      </div>
    </form>
  );
};
