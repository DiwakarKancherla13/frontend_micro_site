import React from "react";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/apps/Mortgage_Assistance/context/AuthContext";
import Layout from "@/apps/Mortgage_Assistance/components/Layout";
import LoginPage from "@/apps/Mortgage_Assistance/pages/LoginPage";
import EvaluatorsPage from "@/apps/Mortgage_Assistance/pages/EvaluatorsPage";
import BPMPage from "@/apps/Mortgage_Assistance/pages/BPMPage";
import BPMDetailPage from "@/apps/Mortgage_Assistance/pages/BPMDetailPage";
import LMSListPage from "@/apps/Mortgage_Assistance/pages/LMSListPage";
import LMSPage from "@/apps/Mortgage_Assistance/pages/LMSPage";
import MIRListPage from "@/apps/Mortgage_Assistance/pages/MIRListPage";
import MIRPage from "@/apps/Mortgage_Assistance/pages/MIRPage";
import MSPListPage from "@/apps/Mortgage_Assistance/pages/MSPListPage";
import MSPPage from "@/apps/Mortgage_Assistance/pages/MSPPage";
import UsersPage from "@/apps/Mortgage_Assistance/pages/AdminUserPage";
import "./styles.css";

const BASE = "/Mortgage_Assistance";
const queryClient = new QueryClient();

const ProtectedLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to={`${BASE}/login`} state={{ from: location }} replace />;
  }
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
};

const RootRedirect: React.FC = () => {
  useAuth();
  return <Navigate to={`${BASE}/bpm`} replace />;
};

const MortgageAssistanceApp: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <div data-app="mortgage-assistance">
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                borderRadius: "10px",
                fontFamily: "Inter, sans-serif",
                fontSize: "14px",
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/evaluators" element={<EvaluatorsPage />} />
              <Route path="/bpm" element={<BPMPage />} />
              <Route path="/bpm/:loan_id" element={<BPMDetailPage />} />
              <Route path="/lms" element={<LMSListPage />} />
              <Route path="/lms/:loan_id" element={<LMSPage />} />
              <Route path="/mir" element={<MIRListPage />} />
              <Route path="/mir/:loan_id" element={<MIRPage />} />
              <Route path="/msp" element={<MSPListPage />} />
              <Route path="/msp/:loan_id" element={<MSPPage />} />
              <Route path="/users" element={<UsersPage />} />
            </Route>
          </Routes>
        </div>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default MortgageAssistanceApp;
