import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HelpCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const README_CONTENT = `# 🏦 RM Copilot — Banking Relationship Manager Dashboard

An AI-powered dashboard built for **Relationship Managers (RMs)** in banking to instantly retrieve customer insights, financial details, property information, loan eligibility, and personalized product recommendations — powered by the **Lyzr AI Agent**.

---

## ⚙️ How It Works

1. **Enter a query** in the search bar at the top (e.g. a Customer ID or a natural language question).
2. Click **Generate Report** (or press \`Enter\`).
3. The query is sent to the **Lyzr AI Agent** via a secure inference endpoint.
4. The agent fetches live customer data, runs analysis, and returns a structured markdown response.
5. The response is rendered beautifully inside the **RM Copilot Response** card — with tables, headings, alerts, and smart quotes.

---

## 🧠 What Type of Queries You Can Ask

| Category | What You Can Ask |
| :--- | :--- |
| 👤 Personal Details | Name, contact, KYC status, risk profile, member since |
| 💰 Financial Health | Account balance, liquidity, idle cash insights |
| 🏠 Property | Owned properties, tenancy, rental income |
| 💳 Loans & Credit | Active loans, eligibility, recommended loan products |
| 📈 Investments | Mutual funds, FDs, recommended investment offers |
| 🚨 Alerts & Service | Open complaints, pending tickets, sales leads |
| 🎯 Personalized Offers | Smart-quote rates, FD projections, cross-sell |

---

## 💬 Example Queries

\`\`\`text
Provide personal details of customer ID 1
Provide property details of customer ID 2
What are loans available for customer ID 3
Give all details of customer ID 2
Show financial health of customer ID 4
\`\`\`
`;

export function HowItWorksDialog() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">
          <HelpCircle className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">How it works</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-xl p-0 flex flex-col gap-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <SheetTitle>How RM Copilot Works</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1 px-6 py-4">
          <article className="max-w-none text-sm leading-relaxed text-foreground pb-6 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mt-2 [&_h1]:mb-4 [&_h1]:pb-2 [&_h1]:border-b [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mt-6 [&_h2]:mb-3 [&_p]:my-2 [&_p]:text-muted-foreground [&_strong]:font-semibold [&_ol]:my-2 [&_ol]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:text-muted-foreground [&_ul]:my-2 [&_ul]:pl-5 [&_ul]:list-disc [&_ul]:text-muted-foreground [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:rounded-md [&_pre]:my-3 [&_hr]:my-6 [&_table]:w-full [&_table]:my-4 [&_table]:border-collapse [&_table]:rounded-lg [&_table]:border [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:border-b [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_td]:text-muted-foreground [&_td]:border-b">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{README_CONTENT}</ReactMarkdown>
          </article>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
