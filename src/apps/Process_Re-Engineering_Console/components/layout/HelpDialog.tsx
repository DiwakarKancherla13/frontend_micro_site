import { HelpCircle, MessageSquare, GitBranch, Cog, Shield, UserCheck, BarChart3, Sparkles } from 'lucide-react';
import { Button } from '@/apps/Process_Re-Engineering_Console/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/apps/Process_Re-Engineering_Console/components/ui/sheet';
import { ScrollArea } from '@/apps/Process_Re-Engineering_Console/components/ui/scroll-area';

const pipelineSteps = [
  { icon: MessageSquare, title: 'Customer Interaction', desc: 'Captures your message and extracts intent in plain English.' },
  { icon: GitBranch, title: 'Classification & Routing', desc: 'Detects category (fraud, complaint, onboarding) and routes to the right agent.' },
  { icon: Cog, title: 'Task Execution', desc: 'A domain agent processes your request and prepares a resolution.' },
  { icon: Shield, title: 'Policy & Compliance', desc: 'Validates the response against business rules and regulations.' },
  { icon: UserCheck, title: 'Human Escalation', desc: 'Flags high-risk or sensitive cases for human review.' },
  { icon: BarChart3, title: 'Outcome Monitoring', desc: 'Tracks SLA, automation effectiveness, and final case outcome.' },
];

const exampleMessages = [
  '"My card was used even though I didn\'t buy anything"  →  Fraud flow',
  '"I was charged twice for my subscription this month"  →  Complaint flow',
  '"How do I open a new account?"  →  Onboarding flow',
];

export function HelpDialog() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          className="gap-2 bg-background/50 backdrop-blur-sm border-border/50 hover:bg-background/80 h-10 px-4"
        >
          <HelpCircle className="h-4 w-4" />
          <span className="font-medium">How it works</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-xl p-0 gap-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-4 border-b space-y-0">
          <div className="flex items-center gap-3 text-left">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shrink-0">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <SheetTitle className="text-xl">How it works</SheetTitle>
              <SheetDescription className="mt-1">
                A multi-agent customer support demo. Here's how to try it.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 px-6 py-5">
          <div className="space-y-6">
            {/* What it is */}
            <section>
              <h3 className="font-semibold text-foreground mb-2">What is this?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                This proof-of-concept demonstrates an automated customer support pipeline powered by
                8 specialized AI agents working together — from understanding the customer's issue
                to resolving, escalating, and monitoring the outcome.
              </p>
            </section>

            {/* How to try */}
            <section>
              <h3 className="font-semibold text-foreground mb-3">How to try it</h3>
              <ol className="space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">1</span>
                  <span>Type a customer-style message in the <strong className="text-foreground">chat panel</strong> on the left (e.g. a complaint, fraud report, or onboarding question).</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">2</span>
                  <span>Watch the <strong className="text-foreground">Agent Flow</strong> panel light up as each of the 6 steps processes your request in real time.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">3</span>
                  <span>Inspect the structured output of each agent in the <strong className="text-foreground">Decision &amp; Outcome</strong> panel on the right.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">4</span>
                  <span>Click <strong className="text-foreground">New Conversation</strong> at the top to reset and try another scenario.</span>
                </li>
              </ol>
            </section>

            {/* Examples */}
            <section>
              <h3 className="font-semibold text-foreground mb-3">Try these examples</h3>
              <div className="space-y-2">
                {exampleMessages.map((msg, i) => (
                  <div key={i} className="rounded-lg border border-border/50 bg-muted/30 px-3 py-2 text-xs text-muted-foreground font-mono">
                    {msg}
                  </div>
                ))}
              </div>
            </section>

            {/* Pipeline */}
            <section>
              <h3 className="font-semibold text-foreground mb-3">The 6-step pipeline</h3>
              <div className="space-y-2">
                {pipelineSteps.map((step, i) => {
                  const Icon = step.icon;
                  return (
                    <div key={i} className="flex gap-3 rounded-lg border border-border/50 bg-card/50 p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                        <Icon className="h-4 w-4 text-accent" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-foreground">
                          {i + 1}. {step.title}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">{step.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Tip */}
            <section className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <h3 className="font-semibold text-foreground text-sm mb-1">💡 Tip</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                The chat shows plain-English replies. The detailed JSON reasoning from each agent
                lives in the right-hand Decision panel — great for understanding what the AI is
                actually doing under the hood.
              </p>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

