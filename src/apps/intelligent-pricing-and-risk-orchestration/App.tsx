import { Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/tooltip";
import { Toaster } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/toaster";
import { Toaster as Sonner } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/sonner";
import { AuthProvider, useAuth } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useAuth";
import Index from "@/apps/intelligent-pricing-and-risk-orchestration/pages/Index";
import Auth from "@/apps/intelligent-pricing-and-risk-orchestration/pages/Auth";
import Dashboard from "@/apps/intelligent-pricing-and-risk-orchestration/pages/Dashboard";
import CompaniesPage from "@/apps/intelligent-pricing-and-risk-orchestration/pages/CompaniesPage";
import PoliciesPage from "@/apps/intelligent-pricing-and-risk-orchestration/pages/PoliciesPage";
import InvoicesPage from "@/apps/intelligent-pricing-and-risk-orchestration/pages/InvoicesPage";
import ClaimsPage from "@/apps/intelligent-pricing-and-risk-orchestration/pages/ClaimsPage";
import UploadPage from "@/apps/intelligent-pricing-and-risk-orchestration/pages/UploadPage";
import NotFound from "@/apps/intelligent-pricing-and-risk-orchestration/pages/NotFound";
import "./styles.css";

const queryClient = new QueryClient();

const BASE = "/intelligent-pricing-and-risk-orchestration";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`${BASE}/auth`} replace />;
  }

  return <>{children}</>;
}

export default function IntelligentPricingApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <div data-app="intelligent-pricing-and-risk-orchestration" className="min-h-full bg-background text-foreground">
          <Routes>
            <Route index element={<Index />} />
            <Route path="auth" element={<Auth />} />
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            >
              <Route path="companies" element={<CompaniesPage />} />
              <Route path="policies" element={<PoliciesPage />} />
              <Route path="invoices" element={<InvoicesPage />} />
              <Route path="claims" element={<ClaimsPage />} />
              <Route path="upload" element={<UploadPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          </div>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
