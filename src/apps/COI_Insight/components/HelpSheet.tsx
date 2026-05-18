import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { HelpCircle, Upload, Sparkles, FileSearch, ShieldCheck, CheckCircle2 } from "lucide-react";

export const HelpSheet = () => (
  <Sheet>
    <SheetTrigger asChild>
      <Button variant="secondary" size="sm" className="gap-2">
        <HelpCircle className="h-4 w-4" /> How it works
      </Button>
    </SheetTrigger>
    <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
      <SheetHeader>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <SheetTitle>OCR Guide</SheetTitle>
        </div>
        <SheetDescription>Learn what this OCR tool does and how to use it in seconds.</SheetDescription>
      </SheetHeader>

      <div className="mt-6 space-y-6">
        <section className="rounded-lg border bg-muted/40 p-4">
          <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> What is this OCR tool?
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            AI-powered document extraction that automatically pulls coverage limits, entities, and signatures from
            Certificate of Insurance (COI) documents — eliminating manual data entry.
          </p>
        </section>

        <section>
          <h3 className="font-semibold text-foreground mb-3">How to use it</h3>
          <ol className="space-y-3">
            {[
              { icon: Upload, title: "Upload a COI document", desc: "Drag & drop a PDF or click to browse. No COI on hand? Pick a sample." },
              { icon: Sparkles, title: 'Click "Process Document"', desc: "The agent reads the document and extracts every relevant field." },
              { icon: FileSearch, title: "Review structured results", desc: "See producer, insured, insurers, coverages and signature status." },
            ].map((s, i) => (
              <li key={i} className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">{i + 1}</div>
                <div>
                  <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                    <s.icon className="h-3.5 w-3.5" /> {s.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h3 className="font-semibold text-foreground mb-3">What we extract</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[
              "Issue date & signature verification",
              "Producer and Insured details",
              "Certificate Holder information",
              "Insurer list (A, B, C…) with NAIC codes",
              "Coverages: General, Auto, Umbrella, Workers' Comp",
              "Policy numbers, term dates and limits",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SheetContent>
  </Sheet>
);
