import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/apps/lending-origination-and-credit-assist/contexts/AuthContext';
import { Logo } from '@/apps/lending-origination-and-credit-assist/components/Logo';
import { Button } from '@/apps/lending-origination-and-credit-assist/components/ui/button';
import { HowItWorksButton } from '@/apps/lending-origination-and-credit-assist/components/HowItWorksButton';
import {
  FileText, BarChart3, Shield, AlertTriangle, CheckCircle2, ArrowRight, LogOut, Clock,
} from 'lucide-react';

const BASE = '/lending-origination-and-credit-assist';

const steps = [
  { icon: FileText, title: 'Document Upload', description: 'Upload your financial documents securely' },
  { icon: BarChart3, title: 'Financial Analysis', description: 'AI-powered analysis of your financials' },
  { icon: Shield, title: 'Credit Policy Check', description: 'Automated policy compliance review' },
  { icon: AlertTriangle, title: 'Risk Assessment', description: 'Comprehensive risk evaluation' },
  { icon: CheckCircle2, title: 'Final Decision', description: 'Instant eligibility determination' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => { logout(); navigate(`${BASE}/`); };
  const handleStartApplication = () => navigate(`${BASE}/eligibility`);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <HowItWorksButton />
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">{user?.name}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
          <h1 className="text-4xl font-bold text-foreground mb-4">Business Loan Eligibility Assessment</h1>
          <p className="text-lg text-muted-foreground mb-8">
            Complete our streamlined 5-step process to receive an instant eligibility decision.
            Our intelligent system analyzes your financial documents and provides personalized recommendations.
          </p>
          <Button variant="banking" size="xl" onClick={handleStartApplication} className="animate-slide-up">
            Check Loan Eligibility
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="max-w-5xl mx-auto">
          <h2 className="text-xl font-semibold text-foreground text-center mb-8">How It Works</h2>
          <div className="grid md:grid-cols-5 gap-4">
            {steps.map((step, index) => (
              <div key={index} className="banking-card-elevated p-6 text-center animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4 shadow-banking-md">
                  <step.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="text-xs font-semibold text-primary mb-2">STEP {index + 1}</div>
                <h3 className="font-semibold text-foreground mb-2 text-sm">{step.title}</h3>
                <p className="text-xs text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-16 grid md:grid-cols-2 gap-6">
          <div className="banking-card p-6 animate-slide-up" style={{ animationDelay: '500ms' }}>
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-info/10 flex items-center justify-center flex-shrink-0">
                <Clock className="h-5 w-5 text-info" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Quick Process</h3>
                <p className="text-sm text-muted-foreground">Complete the entire eligibility assessment in under 10 minutes.</p>
              </div>
            </div>
          </div>

          <div className="banking-card p-6 animate-slide-up" style={{ animationDelay: '600ms' }}>
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center flex-shrink-0">
                <Shield className="h-5 w-5 text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Bank-Grade Security</h3>
                <p className="text-sm text-muted-foreground">Your documents are encrypted and handled with the highest security standards.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
