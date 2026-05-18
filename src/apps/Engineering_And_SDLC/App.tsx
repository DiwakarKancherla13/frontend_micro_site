import { Toaster } from "@/apps/Engineering_And_SDLC/components/ui/toaster";
import { Toaster as Sonner } from "@/apps/Engineering_And_SDLC/components/ui/sonner";
import { TooltipProvider } from "@/apps/Engineering_And_SDLC/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import Index from "@/apps/Engineering_And_SDLC/pages/Index";
import NotFound from "@/apps/Engineering_And_SDLC/pages/NotFound";
import "./styles.css";

const queryClient = new QueryClient();

const EngineeringAndSDLCApp = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <div data-app="engineering-and-sdlc">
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

export default EngineeringAndSDLCApp;
