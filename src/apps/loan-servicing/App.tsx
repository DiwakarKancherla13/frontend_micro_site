import { Toaster } from "@/apps/loan-servicing/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import LoanDashboard from "@/apps/loan-servicing/pages/LoanDashboard";
import LoanDetails from "@/apps/loan-servicing/pages/LoanDetails";
import NotFound from "@/apps/loan-servicing/pages/NotFound";
import "./styles.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 2,
    },
  },
});

const LoanServicingApp = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <div data-app="loan-servicing">
        <Toaster />
        <Sonner />
        <Routes>
          <Route path="/" element={<LoanDashboard />} />
          <Route path="/loan/:borrowerName" element={<LoanDetails />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </TooltipProvider>
  </QueryClientProvider>
);

export default LoanServicingApp;
