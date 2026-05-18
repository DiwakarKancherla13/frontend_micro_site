import { Toaster as Sonner } from "@/apps/lending-origination-and-credit-assist/components/ui/sonner";
import { TooltipProvider } from "@/apps/lending-origination-and-credit-assist/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@/apps/lending-origination-and-credit-assist/contexts/AuthContext";
import { LoanApplicationProvider } from "@/apps/lending-origination-and-credit-assist/contexts/LoanApplicationContext";
import Index from "@/apps/lending-origination-and-credit-assist/pages/Index";
import Login from "@/apps/lending-origination-and-credit-assist/pages/Login";
import Dashboard from "@/apps/lending-origination-and-credit-assist/pages/Dashboard";
import Eligibility from "@/apps/lending-origination-and-credit-assist/pages/Eligibility";
import NotFound from "@/apps/lending-origination-and-credit-assist/pages/NotFound";
import "./styles.css";

const queryClient = new QueryClient();
const BASE = "/lending-origination-and-credit-assist";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to={`${BASE}/login`} replace state={{ from: location }} />;
  }
  return <>{children}</>;
}

const LendingOriginationApp = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <AuthProvider>
        <LoanApplicationProvider>
          <div className="lending-origination-root">
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/eligibility" element={<ProtectedRoute><Eligibility /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </div>
        </LoanApplicationProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default LendingOriginationApp;
