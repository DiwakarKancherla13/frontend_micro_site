import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DashboardCard } from "@/apps/RM_Copilot/components/DashboardCard";
import { HowItWorksDialog } from "@/apps/RM_Copilot/components/HowItWorksDialog";
import { queryAgent } from "@/apps/RM_Copilot/lib/api";
import { toast } from "sonner";
import { Search, Bot, RotateCcw } from "lucide-react";

export default function Index() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");

  const handleSubmit = async () => {
    if (!query.trim()) {
      toast.error("Please enter a Customer ID or query");
      return;
    }
    setLoading(true);
    setResponse("");
    try {
      const raw = await queryAgent(query);
      setResponse(raw);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Bot className="h-5 w-5" />
            </div>
            <h1 className="hidden text-lg font-bold tracking-tight sm:block">
              RM Copilot
            </h1>
          </div>

          <div className="flex flex-1 items-center gap-2">
            <div className="relative flex-1 max-w-2xl">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Enter Customer ID or query..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              />
            </div>
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? "Generating..." : "Generate Report"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setResponse("");
              }}
              disabled={loading}
            >
              <RotateCcw className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
            <HowItWorksDialog />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <DashboardCard
          title="RM Copilot Response"
          icon={Bot}
          content={response}
          loading={loading}
          fullWidth
        />
      </main>
    </div>
  );
}
