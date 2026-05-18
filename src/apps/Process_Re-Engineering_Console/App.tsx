import { Toaster } from "@/apps/Process_Re-Engineering_Console/components/ui/toaster";
import { Toaster as Sonner } from "@/apps/Process_Re-Engineering_Console/components/ui/sonner";
import { TooltipProvider } from "@/apps/Process_Re-Engineering_Console/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import Index from "@/apps/Process_Re-Engineering_Console/pages/Index";
import NotFound from "@/apps/Process_Re-Engineering_Console/pages/NotFound";
import "./styles.css";

const queryClient = new QueryClient();

const ProcessReEngineeringConsoleApp = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <div data-app="process-re-engineering-console">
        <Toaster />
        <Sonner />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </TooltipProvider>
  </QueryClientProvider>
);

export default ProcessReEngineeringConsoleApp;
