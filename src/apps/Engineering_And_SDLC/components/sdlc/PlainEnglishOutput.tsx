import { ArrowRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/apps/Engineering_And_SDLC/lib/utils";

interface PlainEnglishOutputProps { content: string; compact?: boolean; }

function cleanLine(line: string) { return line.replace(/^[•\-*]\s*/, "").trim(); }
function splitLabel(line: string) {
  const m = cleanLine(line).match(/^([^:]{2,48}):\s*(.+)$/);
  return m ? { label: m[1], value: m[2] } : null;
}

export function PlainEnglishOutput({ content, compact = false }: PlainEnglishOutputProps) {
  const sections = content.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
  return (
    <div className={cn("space-y-3", compact && "space-y-2")}>
      {sections.map((section, index) => {
        const lines = section.split("\n").map((l) => l.trim()).filter(Boolean);
        const heading = lines[0]?.endsWith(":") ? lines[0].replace(/:$/, "") : null;
        const bodyLines = heading ? lines.slice(1) : lines;
        return (
          <section
            key={`${heading ?? bodyLines[0]}-${index}`}
            className={cn(
              "relative overflow-hidden rounded-xl border border-summary-border bg-summary-surface p-4 shadow-summary",
              "before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-summary-accent",
              compact && "rounded-lg p-3 shadow-sm"
            )}
          >
            {heading && (
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-summary-surface-strong text-summary-accent ring-1 ring-summary-border">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <h4 className={cn("text-base font-bold tracking-tight text-foreground", compact && "text-sm")}>{heading}</h4>
              </div>
            )}
            <div className={cn("space-y-2 text-sm leading-6 text-foreground/85", compact && "text-sm leading-5")}>
              {bodyLines.map((line, lineIndex) => {
                const labeled = splitLabel(line);
                if (labeled) {
                  return (
                    <p key={`${line}-${lineIndex}`}>
                      <span className="font-semibold text-foreground">{labeled.label}: </span>
                      <span className="text-muted-foreground">{labeled.value}</span>
                    </p>
                  );
                }
                return (
                  <div key={`${line}-${lineIndex}`} className="flex gap-2 rounded-lg bg-card/60 px-3 py-2">
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-summary-accent" />
                    <p className="text-muted-foreground">{cleanLine(line)}</p>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
