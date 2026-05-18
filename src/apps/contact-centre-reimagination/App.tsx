import { Toaster } from "@/apps/contact-centre-reimagination/components/ui/toaster";
import { Toaster as Sonner } from "@/apps/contact-centre-reimagination/components/ui/sonner";
import { TooltipProvider } from "@/apps/contact-centre-reimagination/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import Index from "@/apps/contact-centre-reimagination/pages/Index";
import NotFound from "@/apps/contact-centre-reimagination/pages/NotFound";
import "./styles.css";

const queryClient = new QueryClient();

const ContactCentreApp = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default ContactCentreApp;
