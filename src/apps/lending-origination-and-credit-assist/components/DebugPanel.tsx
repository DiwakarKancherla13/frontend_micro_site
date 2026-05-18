import { useState } from 'react';
import { ChevronDown, ChevronUp, Bug, Copy, Check, X } from 'lucide-react';
import { Button } from '@/apps/lending-origination-and-credit-assist/components/ui/button';
import { ScrollArea } from '@/apps/lending-origination-and-credit-assist/components/ui/scroll-area';
import { cn } from '@/apps/lending-origination-and-credit-assist/lib/utils';

export interface AgentDebugLog {
  step: number;
  agentName: string;
  timestamp: Date;
  input: unknown;
  rawResponse: string;
  parsedOutput: unknown;
}

interface DebugPanelProps {
  logs: AgentDebugLog[];
}

const STEP_COLORS = [
  'border-blue-500 bg-blue-500/10',
  'border-green-500 bg-green-500/10',
  'border-yellow-500 bg-yellow-500/10',
  'border-orange-500 bg-orange-500/10',
  'border-purple-500 bg-purple-500/10',
];

const STEP_BADGES = [
  'bg-blue-500',
  'bg-green-500',
  'bg-yellow-500',
  'bg-orange-500',
  'bg-purple-500',
];

export function DebugPanel({ logs }: DebugPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedLogs, setExpandedLogs] = useState<Set<number>>(new Set());
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const toggleLog = (index: number) => {
    const ne = new Set(expandedLogs);
    ne.has(index) ? ne.delete(index) : ne.add(index);
    setExpandedLogs(ne);
  };
  const toggleSection = (key: string) => {
    const ne = new Set(expandedSections);
    ne.has(key) ? ne.delete(key) : ne.add(key);
    setExpandedSections(ne);
  };
  const copyToClipboard = async (content: string, key: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };
  const formatJson = (data: unknown): string => {
    try { return JSON.stringify(data, null, 2); } catch { return String(data); }
  };

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} className="fixed bottom-4 right-4 z-50 shadow-lg" variant="outline" size="sm">
        <Bug className="h-4 w-4 mr-2" />
        Debug Panel ({logs.length})
      </Button>
    );
  }

  return (
    <div className="fixed bottom-0 right-0 w-full md:w-[600px] h-[50vh] bg-background border-t border-l border-border shadow-xl z-50 flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-border bg-muted/50">
        <div className="flex items-center gap-2">
          <Bug className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">Agent Debug Panel</h3>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">{logs.length} logs</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 p-3">
        {logs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Bug className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No agent responses captured yet.</p>
            <p className="text-xs">Process steps to see debug output here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log, index) => {
              const isExpanded = expandedLogs.has(index);
              const inputKey = `input-${index}`;
              const rawKey = `raw-${index}`;
              const parsedKey = `parsed-${index}`;
              return (
                <div key={index} className={cn("border-l-4 rounded-lg overflow-hidden", STEP_COLORS[log.step] || STEP_COLORS[0])}>
                  <button onClick={() => toggleLog(index)} className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className={cn("px-2 py-0.5 rounded text-xs font-medium text-white", STEP_BADGES[log.step] || STEP_BADGES[0])}>Step {log.step}</span>
                      <span className="font-medium text-foreground text-sm">{log.agentName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{log.timestamp.toLocaleTimeString()}</span>
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="p-3 pt-0 space-y-3">
                      {[
                        { key: inputKey, label: '📤 Input Sent', content: formatJson(log.input) },
                        { key: rawKey, label: '📥 Raw Agent Response', content: log.rawResponse || '(empty response)' },
                        { key: parsedKey, label: '✅ Parsed Output', content: formatJson(log.parsedOutput) },
                      ].map(section => (
                        <div key={section.key} className="border border-border rounded-lg overflow-hidden">
                          <button onClick={() => toggleSection(section.key)} className="w-full p-2 flex items-center justify-between bg-muted/30 hover:bg-muted/50">
                            <span className="text-xs font-medium text-muted-foreground">{section.label}</span>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); copyToClipboard(section.content, section.key); }}>
                                {copiedKey === section.key ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
                              </Button>
                              {expandedSections.has(section.key) ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                            </div>
                          </button>
                          {expandedSections.has(section.key) && (
                            <pre className="p-2 text-xs bg-muted/20 overflow-x-auto max-h-64 overflow-y-auto whitespace-pre-wrap">{section.content}</pre>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
