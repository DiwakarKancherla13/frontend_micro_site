import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/apps/intelligent-pricing-and-risk-orchestration/components/Sidebar";
import { StatCard } from "@/apps/intelligent-pricing-and-risk-orchestration/components/StatCard";
import { AgentWorkflow } from "@/apps/intelligent-pricing-and-risk-orchestration/components/AgentWorkflow";
import { HowItWorks } from "@/apps/intelligent-pricing-and-risk-orchestration/components/HowItWorks";
import { useUserData } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useUserData";
import { useAuth } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useAuth";
import { FileText, ClipboardList, Receipt, Shield, AlertCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/card";
import { Progress } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/alert";

const BASE = "/intelligent-pricing-and-risk-orchestration";

function DashboardHome() {
  const { user } = useAuth();
  const { currentCustomer, userPolicies, stats, isLoading, hasError, userEmail } = useUserData();

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(amount);

  const utilizationPercentage = stats.totalPolicyCoverage > 0
    ? (stats.totalUtilized / stats.totalPolicyCoverage) * 100 : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Loading your data...</p>
          <p className="text-sm text-muted-foreground">Fetching details for: {userEmail}</p>
        </div>
      </div>
    );
  }
  if (hasError) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold">Welcome, {user?.name || 'User'}</h1>
          <p className="text-muted-foreground mt-1">Your policy dashboard</p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Connection Error</AlertTitle>
          <AlertDescription>Unable to connect to the server. Please try again later.</AlertDescription>
        </Alert>
      </div>
    );
  }
  if (!currentCustomer) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold">Welcome, {user?.name || 'User'}</h1>
          <p className="text-muted-foreground mt-1">Your policy dashboard</p>
        </div>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No Customer Record Found</AlertTitle>
          <AlertDescription>
            No customer record was found for email: <strong>{userEmail}</strong>
            <br />Please use one of the suggested demo emails.
          </AlertDescription>
        </Alert>
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Agent Workflows</h2>
          <AgentWorkflow />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Welcome, {currentCustomer.customer_name}</h1>
        <p className="text-muted-foreground mt-1">Your policy dashboard overview</p>
      </div>
      <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold">
              {currentCustomer.customer_name.charAt(0)}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold">{currentCustomer.customer_name}</h2>
              <p className="text-muted-foreground">{currentCustomer.customer_email}</p>
              <p className="text-sm text-muted-foreground">ID: {currentCustomer.customer_id} | Phone: {currentCustomer.customer_mobile}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total Coverage</p>
              <p className="text-2xl font-bold text-primary">{formatCurrency(stats.totalPolicyCoverage)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Policies" value={stats.activePolicies} icon={FileText} />
        <StatCard title="Total Claims" value={stats.totalClaims} icon={ClipboardList} />
        <StatCard title="Approved Claims" value={stats.approvedClaims} icon={Shield} />
        <StatCard title="Invoices" value={stats.totalInvoices} icon={Receipt} />
      </div>
      {stats.totalPolicyCoverage > 0 && (
        <Card>
          <CardHeader><CardTitle>Coverage Utilization</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Used: {formatCurrency(stats.totalUtilized)}</span>
                <span>Total: {formatCurrency(stats.totalPolicyCoverage)}</span>
              </div>
              <Progress value={utilizationPercentage} className="h-3" />
              <p className="text-sm text-muted-foreground text-center">
                {utilizationPercentage.toFixed(1)}% of total coverage utilized
              </p>
            </div>
          </CardContent>
        </Card>
      )}
      {userPolicies.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Your Policies</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {userPolicies.map((policy) => (
                <div key={policy.policy_id} className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{policy.policy_name}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      policy.policy_status === 'Active' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
                    }`}>
                      {policy.policy_status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{policy.policy_category}</p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{formatCurrency(policy.policy_utilised)}</span>
                      <span className="text-muted-foreground">/ {formatCurrency(policy.policy_amount)}</span>
                    </div>
                    <Progress value={(policy.policy_utilised / policy.policy_amount) * 100} className="h-1.5" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Agent Workflows</h2>
        <AgentWorkflow />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const location = useLocation();
  const isHome = location.pathname === `${BASE}/dashboard`;
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 flex items-center justify-end gap-2 px-8 py-4 border-b bg-background/80 backdrop-blur">
          <HowItWorks />
        </header>
        <div className="p-8">
          {isHome ? <DashboardHome /> : <Outlet />}
        </div>
      </main>
    </div>
  );
}
