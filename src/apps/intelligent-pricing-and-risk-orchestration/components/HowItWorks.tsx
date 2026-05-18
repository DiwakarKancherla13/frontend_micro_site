import { useState } from "react";
import { HelpCircle, CheckCircle2, Mail, Upload, Workflow, Shield, AlertTriangle } from "lucide-react";
import { Button } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/sheet";
import { ScrollArea } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/scroll-area";

export function HowItWorks() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <HelpCircle className="w-4 h-4" />
          How it Works
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[320px] sm:w-[360px] sm:max-w-[360px] p-4 flex flex-col">
        <SheetHeader className="space-y-1">
          <SheetTitle className="flex items-center gap-2 text-base">
            <HelpCircle className="w-4 h-4 text-primary" />
            How it Works
          </SheetTitle>
          <SheetDescription className="text-xs">Quick reference guide while you work.</SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1 mt-3 pr-3 -mr-2">
          <div className="space-y-6 py-2">
            <section className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">1. Sign In</h3>
              </div>
              <div className="ml-11 text-sm text-muted-foreground space-y-2">
                <p>Click a suggested email chip to auto-fill, then click <strong>Continue to Dashboard</strong>.</p>
                <ul className="list-disc list-inside space-y-1">
                  <li><code className="text-xs bg-muted px-1.5 py-0.5 rounded">kancherladiwakar@gmail.com</code></li>
                  <li><code className="text-xs bg-muted px-1.5 py-0.5 rounded">nadellahimavanth@gmail.com</code></li>
                </ul>
              </div>
            </section>
            <section className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Shield className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">2. Explore the Dashboard</h3>
              </div>
              <div className="ml-11 text-sm text-muted-foreground space-y-2">
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>My Policies</strong> — Active coverage and utilization</li>
                  <li><strong>My Invoices</strong> — Hospital bills</li>
                  <li><strong>My Claims</strong> — Claim history</li>
                  <li><strong>Partner Hospitals</strong> — Network providers</li>
                </ul>
              </div>
            </section>
            <section className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Upload className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">3. File a Claim</h3>
              </div>
              <div className="ml-11 text-sm text-muted-foreground space-y-2">
                <ol className="list-decimal list-inside space-y-1">
                  <li>Select a Policy Document</li>
                  <li>Select a Bill / Invoice</li>
                  <li>Click Start Processing</li>
                </ol>
              </div>
            </section>
            <section className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Workflow className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">4. Watch the Pipeline</h3>
              </div>
              <div className="ml-11 text-sm text-muted-foreground space-y-2">
                <ul className="list-disc list-inside space-y-1">
                  <li>Extraction Agents</li>
                  <li>Validation Agents</li>
                  <li>Risk Agent</li>
                  <li>Insertion Agents</li>
                </ul>
              </div>
            </section>
            <section className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">5. Review the Result</h3>
              </div>
              <div className="ml-11 text-sm text-muted-foreground space-y-2">
                <p>Each agent block shows its full JSON response.</p>
              </div>
            </section>
            <section className="space-y-2 border-t pt-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                </div>
                <h3 className="font-semibold text-lg">Troubleshooting</h3>
              </div>
              <div className="ml-11 text-sm text-muted-foreground space-y-2">
                <ul className="list-disc list-inside space-y-1">
                  <li>Use the suggested emails to ensure a customer record exists.</li>
                  <li>Pipeline can take up to 3 minutes.</li>
                </ul>
              </div>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
