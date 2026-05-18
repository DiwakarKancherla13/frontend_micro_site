import { Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/apps/gre-new-proctor/components/ui/tooltip";
import { Toaster } from "@/apps/gre-new-proctor/components/ui/toaster";
import { Toaster as Sonner } from "@/apps/gre-new-proctor/components/ui/sonner";
import { UserProvider } from "@/apps/gre-new-proctor/contexts/UserContext";
import Index from "@/apps/gre-new-proctor/pages/Index";
import Proctor from "@/apps/gre-new-proctor/pages/Proctor";
import NotFound from "@/apps/gre-new-proctor/pages/NotFound";

const queryClient = new QueryClient();

export default function GreNewProctorApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <Routes>
            <Route path="proctor" element={<Proctor />} />
            <Route index element={<Index />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </UserProvider>
    </QueryClientProvider>
  );
}
