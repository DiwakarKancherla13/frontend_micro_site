import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useAuth";
import { Button } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/button";
import { Input } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/input";
import { Label } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/label";
import { Shield, ArrowRight } from "lucide-react";
import { useToast } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/use-toast";

const BASE = "/intelligent-pricing-and-risk-orchestration";

export default function Auth() {
  const [email, setEmail] = useState("");
  const { saveCredentials } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast({ title: "Email required", description: "Please enter your email address.", variant: "destructive" });
      return;
    }
    const derivedName = email.split("@")[0] || "User";
    saveCredentials(derivedName, email, "");
    toast({ title: "Welcome!", description: "Logging you in..." });
    navigate(`${BASE}/dashboard`);
  };

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center">
              <Shield className="w-6 h-6 text-accent-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">PolicyFlow</h1>
              <p className="text-sm text-muted-foreground">Automation Suite</p>
            </div>
          </div>
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Get Started</h2>
            <p className="text-muted-foreground">Enter your email to access your policies</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email" type="email" placeholder="you@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                className="h-12" required
              />
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Click a suggestion to fill the email, then click Continue to Dashboard:
                </p>
                <div className="flex flex-wrap gap-2">
                  {["kancherladiwakar@gmail.com", "nadellahimavanth@gmail.com"].map((s) => (
                    <button
                      key={s} type="button" onClick={() => setEmail(s)}
                      className="px-3 py-1.5 rounded-md border border-border bg-muted/50 text-xs font-medium text-foreground hover:bg-primary/10 hover:border-primary hover:text-primary transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <Button type="submit" size="xl" className="w-full">
              Continue to Dashboard
              <ArrowRight className="w-5 h-5" />
            </Button>
          </form>
        </div>
      </div>
      <div className="hidden lg:flex flex-1 gradient-hero items-center justify-center p-12">
        <div className="max-w-lg text-center">
          <div className="w-20 h-20 rounded-2xl bg-accent/20 flex items-center justify-center mx-auto mb-8">
            <Shield className="w-10 h-10 text-accent" />
          </div>
          <h2 className="text-4xl font-bold text-primary-foreground mb-4">
            Automate Your Policy Claims
          </h2>
          <p className="text-lg text-primary-foreground/80">
            Streamline your insurance workflow with AI-powered data extraction, validation, and decision making.
          </p>
        </div>
      </div>
    </div>
  );
}
