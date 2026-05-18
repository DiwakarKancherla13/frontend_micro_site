import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useAuth";

const BASE = "/intelligent-pricing-and-risk-orchestration";

const Index = () => {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  useEffect(() => {
    if (!isLoading) {
      navigate(user ? `${BASE}/dashboard` : `${BASE}/auth`, { replace: true });
    }
  }, [user, isLoading, navigate]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="animate-pulse">
        <div className="w-12 h-12 rounded-xl gradient-accent mx-auto mb-4" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
};
export default Index;
