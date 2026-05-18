import { Send } from "lucide-react";
import { Button } from "@/apps/Engineering_And_SDLC/components/ui/button";
import { Textarea } from "@/apps/Engineering_And_SDLC/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/apps/Engineering_And_SDLC/components/ui/card";

interface ChangeInputPanelProps {
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  isProcessing: boolean;
}

export function ChangeInputPanel({ input, onInputChange, onSubmit, isProcessing }: ChangeInputPanelProps) {
  const examples = [
    "Add passwordless login using email magic links for existing users.",
    "Introduce a payment refund workflow with manager approval above $500.",
    "Update the mobile checkout screen to support saved delivery addresses.",
  ];
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onSubmit(); }
  };
  return (
    <div className="flex h-full flex-col">
      <Card className="flex h-full flex-col border-border bg-card shadow-sm">
        <CardHeader className="border-b border-border bg-card pb-2">
          <CardTitle className="text-lg font-semibold text-foreground">Change Input</CardTitle>
          <p className="text-sm text-muted-foreground">Engineer View — Enter requirements to analyze</p>
          <div className="pt-2">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Try these</p>
            <div className="flex flex-wrap gap-2">
              {examples.map((example, index) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => onInputChange(example)}
                  disabled={isProcessing}
                  className="rounded-full border border-summary-border bg-summary-surface-strong px-2.5 py-1 text-xs font-medium text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Example {index + 1}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-2.5 p-4">
          <Textarea
            placeholder="Enter a user story, requirement, or change description…"
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
            className="min-h-[72px] flex-1 resize-none border-border bg-background text-sm leading-relaxed focus-visible:ring-summary-accent"
          />
          <Button onClick={onSubmit} disabled={!input.trim() || isProcessing} className="w-full gap-2 text-sm font-medium" size="default">
            <Send className="h-5 w-5" />
            Analyze Change
          </Button>
          <p className="text-xs text-muted-foreground text-center">Press ⌘+Enter to submit</p>
        </CardContent>
      </Card>
    </div>
  );
}
