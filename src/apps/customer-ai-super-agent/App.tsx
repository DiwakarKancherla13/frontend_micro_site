import { Toaster as Sonner } from "@/apps/customer-ai-super-agent/components/ui/sonner";
import { TooltipProvider } from "@/apps/customer-ai-super-agent/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import Index from "@/apps/customer-ai-super-agent/pages/Index";
import NotFound from "@/apps/customer-ai-super-agent/pages/NotFound";
import "./styles.css";

const queryClient = new QueryClient();

const CustomerAiSuperAgentApp = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default CustomerAiSuperAgentApp;
