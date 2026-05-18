import { useState } from "react";
import { ChevronDown, ChevronRight, Copy, Check } from "lucide-react";
import { Button } from "@/apps/Engineering_And_SDLC/components/ui/button";

interface JsonViewerProps { data: Record<string, unknown> | null; title: string; defaultOpen?: boolean; }

export function JsonViewer({ data, title, defaultOpen = false }: JsonViewerProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (data) {
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  return (
    <div className="rounded-lg border border-border bg-muted/30">
      <button onClick={() => setIsOpen(!isOpen)} className="flex w-full items-center justify-between p-3 text-left hover:bg-muted/50 transition-colors">
        <div className="flex items-center gap-2">
          {isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
          <span className="text-sm font-medium text-foreground">{title}</span>
        </div>
        {data && (
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleCopy(); }} className="h-7 px-2">
            {copied ? <Check className="h-3.5 w-3.5 text-agent-completed" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        )}
      </button>
      {isOpen && (
        <div className="border-t border-border p-3">
          {data ? (
            <pre className="overflow-x-auto text-xs leading-relaxed">
              <code className="text-foreground">{JSON.stringify(data, null, 2)}</code>
            </pre>
          ) : (
            <p className="text-sm text-muted-foreground italic">No output yet — awaiting agent response</p>
          )}
        </div>
      )}
    </div>
  );
}
