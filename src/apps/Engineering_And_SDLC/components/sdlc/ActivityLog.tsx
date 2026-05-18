import { AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/apps/Engineering_And_SDLC/components/ui/card";
import { ScrollArea } from "@/apps/Engineering_And_SDLC/components/ui/scroll-area";
import { PlainEnglishOutput } from "./PlainEnglishOutput";
import type { ChatMessage } from "@/apps/Engineering_And_SDLC/types/sdlc";
import { cn } from "@/apps/Engineering_And_SDLC/lib/utils";

interface ActivityLogProps { chatHistory: ChatMessage[]; }

export function ActivityLog({ chatHistory }: ActivityLogProps) {
  return (
    <Card className="flex h-full min-h-0 flex-col border-border bg-card shadow-sm">
      <CardHeader className="border-b border-border bg-card py-2">
        <CardTitle className="text-lg font-semibold text-foreground">Activity Log</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1">
        <ScrollArea className="h-full custom-scrollbar">
          {chatHistory.length === 0 ? (
            <div className="flex h-32 items-center justify-center">
              <p className="text-base text-muted-foreground">No activity yet. Submit a change to begin.</p>
            </div>
          ) : (
            <div className="space-y-4 pr-4">
              {chatHistory.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "rounded-lg p-4",
                    message.type === "user" && "ml-4 bg-primary text-primary-foreground",
                    message.type === "agent" && "mr-4 border border-border bg-card",
                    message.type === "system" && "mx-2 border border-destructive/30 bg-destructive/10"
                  )}
                >
                  {message.type === "system" && (
                    <div className="mb-2 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-destructive" />
                      <span className="text-sm font-medium text-destructive">System</span>
                    </div>
                  )}
                  {message.agentName && <p className="mb-2 text-sm font-semibold text-primary">{message.agentName}</p>}
                  {message.type === "agent" ? (
                    <PlainEnglishOutput content={message.content} compact />
                  ) : (
                    <p className="whitespace-pre-wrap text-base leading-relaxed">{message.content}</p>
                  )}
                  <p className="mt-3 text-xs opacity-60">{message.timestamp.toLocaleTimeString()}</p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
