import { useState } from "react";
import { HelpCircle, Upload, ScanLine, GitCompare, CheckCircle2, History, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

const steps = [
  {
    icon: Upload,
    title: "1. Upload a Document",
    description:
      "From the dashboard, click 'Upload Document'. You can upload your own PDF (loan statement, modification notice) or pick a sample document like Ava_Thompson_update1_1.pdf.",
  },
  {
    icon: ScanLine,
    title: "2. OCR Extraction",
    description:
      "The document is sent through our secure proxy to the Lyzr OCR agent, which extracts the borrower name, current principal, and APR. Processing typically takes 20–90 seconds.",
  },
  {
    icon: GitCompare,
    title: "3. Match & Compare",
    description:
      "The borrower name is matched against existing loan records. A side-by-side comparison shows the database value vs. the extracted value for each field.",
  },
  {
    icon: CheckCircle2,
    title: "4. Approve Changes",
    description:
      "You explicitly approve each field change. Nothing is updated automatically — you remain in full control of what gets written to the loan record.",
  },
  {
    icon: History,
    title: "5. Audit Trail",
    description:
      "Every approved update is logged with a session ID, timestamp, and the old/new values. View the full history in the sidebar of the loan detail page.",
  },
];

export function HowItWorks() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <HelpCircle className="h-4 w-4" />
          How it Works
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] p-0">
        <DialogHeader className="p-6 pb-4 border-b border-border">
          <DialogTitle className="text-2xl flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            About LoanSync Resolve
          </DialogTitle>
          <DialogDescription className="text-base pt-2">
            An enterprise loan reconciliation tool that syncs OCR-extracted PDF
            data with bank servicing records — keeping a human in the loop for
            every change.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] px-6 py-4">
          <div className="space-y-6">
            <section>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                What is this?
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                LoanSync Resolve helps loan servicing teams reconcile data from
                physical or scanned loan documents (statements, modification
                notices, payoff letters) against the loan servicing system of
                record. It eliminates manual data entry while preventing
                silent, automated mistakes.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-foreground mb-3">
                How it works
              </h3>
              <div className="space-y-4">
                {steps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.title} className="flex gap-4">
                      <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground mb-1">
                          {step.title}
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                How to use it
              </h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground leading-relaxed">
                <li>
                  Open the <span className="font-medium text-foreground">Dashboard</span>{" "}
                  to see all loans and their servicing status.
                </li>
                <li>
                  Click <span className="font-medium text-foreground">Upload Document</span>{" "}
                  in the top-right corner.
                </li>
                <li>
                  Drop a PDF or pick one of the sample documents provided.
                </li>
                <li>
                  Wait for OCR extraction to complete (a progress bar will
                  appear).
                </li>
                <li>
                  Review the comparison panel and approve only the fields you
                  want to update.
                </li>
                <li>
                  Verify the change on the loan detail page and review the
                  audit history sidebar.
                </li>
              </ol>
            </section>

            <section className="rounded-lg border border-border bg-secondary/40 p-4">
              <h3 className="text-sm font-semibold text-foreground mb-2">
                Status legend
              </h3>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <span className="inline-block w-2 h-2 rounded-full bg-success mr-2 align-middle" />
                  <span className="font-medium text-foreground">Current</span> — loan is in good standing
                </li>
                <li>
                  <span className="inline-block w-2 h-2 rounded-full bg-accent mr-2 align-middle" />
                  <span className="font-medium text-foreground">In Review</span> — action may be required
                </li>
                <li>
                  <span className="inline-block w-2 h-2 rounded-full bg-destructive mr-2 align-middle" />
                  <span className="font-medium text-foreground">Delinquent</span> — immediate attention needed
                </li>
              </ul>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}