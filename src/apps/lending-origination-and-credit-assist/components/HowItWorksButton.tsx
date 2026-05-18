import { useState } from 'react';
import { Button } from '@/apps/lending-origination-and-credit-assist/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/apps/lending-origination-and-credit-assist/components/ui/dialog';
import { ScrollArea } from '@/apps/lending-origination-and-credit-assist/components/ui/scroll-area';
import {
  FileText,
  BarChart3,
  Shield,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Upload,
  Cpu,
  MousePointerClick,
  Sparkles,
} from 'lucide-react';

const steps = [
  { icon: FileText, title: 'Document Upload', description: 'Upload your financial documents securely' },
  { icon: BarChart3, title: 'Financial Analysis', description: 'AI-powered analysis of your financials' },
  { icon: Shield, title: 'Credit Policy Check', description: 'Automated policy compliance review' },
  { icon: AlertTriangle, title: 'Risk Assessment', description: 'Comprehensive risk evaluation' },
  { icon: CheckCircle2, title: 'Final Decision', description: 'Instant eligibility determination' },
];

export function HowItWorksButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="gap-2">
        <HelpCircle className="h-4 w-4" />
        <span className="hidden sm:inline">How It Works</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
            <DialogTitle className="flex items-center gap-2 text-2xl">
              <Sparkles className="h-6 w-6 text-primary" />
              How It Works
            </DialogTitle>
            <DialogDescription>
              Everything you need to know about the Loan Eligibility Assessment platform
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[calc(85vh-100px)] px-6 pb-6">
            <div className="space-y-6 py-4">
              <section>
                <h3 className="text-lg font-semibold text-foreground mb-2">What is this?</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This is an AI-powered <strong className="text-foreground">Business Loan Eligibility Assessment</strong> platform.
                  It automates the entire underwriting workflow — from document validation to final loan decision —
                  using a chain of specialized AI agents.
                </p>
              </section>

              <section>
                <h3 className="text-lg font-semibold text-foreground mb-3">How it works</h3>
                <div className="space-y-3">
                  {steps.map((step, idx) => (
                    <div key={idx} className="flex gap-4 p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                        <step.icon className="h-5 w-5 text-primary-foreground" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-primary">STEP {idx + 1}</span>
                          <h4 className="font-semibold text-foreground text-sm">{step.title}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-lg font-semibold text-foreground mb-3">How to use</h3>
                <div className="space-y-3">
                  {[
                    { icon: MousePointerClick, title: '1. Start the assessment', body: <>Click <strong className="text-foreground">"Check Loan Eligibility"</strong> on the dashboard to begin.</> },
                    { icon: Upload, title: '2. Upload documents', body: <>Upload your <strong className="text-foreground">Loan Application, Bank Statement, Income Statement, and Balance Sheet</strong> as PDFs. Or pick a pre-loaded test case to try a demo.</> },
                    { icon: Cpu, title: '3. Watch the agents work', body: <>The 5-step stepper shows live progress. Open the <strong className="text-foreground">Debug Panel</strong> to inspect raw inputs/outputs.</> },
                    { icon: CheckCircle2, title: '4. Review the decision', body: <>Get an instant decision: <strong className="text-success">Approved</strong>, <strong className="text-warning">Conditional</strong>, or <strong className="text-destructive">Declined</strong>.</> },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <item.icon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground text-sm mb-1">{item.title}</h4>
                        <p className="text-sm text-muted-foreground">{item.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-lg bg-info/5 border border-info/20 p-4">
                <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-info" />
                  Pro tips
                </h3>
                <ul className="text-sm text-muted-foreground space-y-1.5 list-disc pl-5">
                  <li>Use the <strong className="text-foreground">test case selector</strong> to quickly try eligible vs. not-eligible scenarios.</li>
                  <li>The <strong className="text-foreground">Debug Panel</strong> shows the exact request/response for each agent.</li>
                  <li>All processing is <strong className="text-foreground">stateless</strong> — no document data is permanently stored.</li>
                </ul>
              </section>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}
