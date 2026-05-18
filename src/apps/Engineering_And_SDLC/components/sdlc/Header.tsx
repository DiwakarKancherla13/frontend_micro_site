import { useState } from "react";
import { RotateCcw, HelpCircle, Lightbulb, MousePointerClick, Workflow, ShieldCheck } from "lucide-react";
import { Button } from "@/apps/Engineering_And_SDLC/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/apps/Engineering_And_SDLC/components/ui/sheet";

interface HeaderProps { onReset: () => void; isProcessing: boolean; }

export function Header({ onReset, isProcessing }: HeaderProps) {
  const [helpOpen, setHelpOpen] = useState(false);
  return (
    <header className="border-b border-border bg-card px-6 py-3 text-foreground shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">AI-Assisted SDLC Console</h1>
          <p className="mt-1 text-sm text-muted-foreground">Agentic AI embedded across the delivery lifecycle</p>
        </div>
        <div className="flex items-center gap-3">
          <Sheet open={helpOpen} onOpenChange={setHelpOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="lg" className="gap-2 text-base">
                <HelpCircle className="h-5 w-5" />
                How it works
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full overflow-y-auto border-l border-agent-processing/20 bg-background p-0 sm:max-w-xl">
              <div className="min-h-full bg-background px-8 py-7">
                <SheetHeader className="space-y-3 text-left">
                  <div className="flex items-start gap-3 pr-8">
                    <div className="mt-1 flex h-11 w-11 items-center justify-center rounded-full border border-agent-processing/20 bg-agent-processing/10 text-agent-processing shadow-sm">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5">
                      <SheetTitle className="text-3xl font-semibold tracking-tight text-foreground">How it works</SheetTitle>
                      <SheetDescription className="max-w-md text-[1.05rem] leading-8 text-muted-foreground">
                        Learn what this application does and how to run the full workflow in a few steps.
                      </SheetDescription>
                    </div>
                  </div>
                </SheetHeader>
                <div className="mt-8 space-y-8">
                  <section className="rounded-2xl border border-agent-processing/15 bg-agent-processing/5 p-6 shadow-sm">
                    <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
                      <Lightbulb className="h-5 w-5 text-agent-processing" />
                      What is this application about?
                    </h3>
                    <p className="mt-3 text-[1.02rem] leading-8 text-muted-foreground">
                      This console demonstrates how AI agents support software delivery. You enter a change request,
                      the request moves through three agents in sequence, and the system returns a delivery recommendation
                      with traceable reasoning.
                    </p>
                  </section>
                  <section>
                    <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
                      <MousePointerClick className="h-5 w-5 text-agent-processing" />
                      How to use it
                    </h3>
                    <ol className="mt-5 space-y-5">
                      {[
                        ["Enter a change request", "Type the requested software change in the Change Input panel."],
                        ["Start the pipeline", "Click Submit to send the request through the agent workflow."],
                        ["Watch each stage complete", "Follow the middle pipeline as each agent processes the request one after another."],
                        ["Review the recommendation", "Check the Decision & Traceability panel for the final outcome."],
                      ].map(([title, body], i) => (
                        <li key={title} className="flex gap-4 rounded-xl border border-border/60 bg-card px-4 py-4 shadow-sm">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-agent-processing text-sm font-semibold text-primary-foreground">{i + 1}</span>
                          <div>
                            <p className="text-lg font-semibold tracking-tight text-foreground">{title}</p>
                            <p className="text-[0.98rem] leading-7 text-muted-foreground">{body}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>
                  <section>
                    <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
                      <Workflow className="h-5 w-5 text-agent-processing" />
                      What happens behind the scenes
                    </h3>
                    <ul className="mt-4 space-y-3 rounded-2xl border border-border/60 bg-card p-5 text-[1.02rem] leading-7 text-muted-foreground shadow-sm">
                      <li><strong className="text-foreground">Requirements Engineering</strong> checks clarity and completeness.</li>
                      <li><strong className="text-foreground">Quality Advisor</strong> reviews delivery risk and concerns.</li>
                      <li><strong className="text-foreground">Delivery Orchestrator</strong> decides auto-delivery or human review.</li>
                    </ul>
                  </section>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <Button variant="outline" onClick={onReset} disabled={isProcessing} className="gap-2 text-base" size="lg">
            <RotateCcw className="h-5 w-5" />
            New Change
          </Button>
        </div>
      </div>
    </header>
  );
}
