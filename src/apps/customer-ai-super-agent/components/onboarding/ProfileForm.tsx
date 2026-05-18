import { useState } from 'react';
import { Button } from '@/apps/customer-ai-super-agent/components/ui/button';
import { Input } from '@/apps/customer-ai-super-agent/components/ui/input';
import { Label } from '@/apps/customer-ai-super-agent/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/apps/customer-ai-super-agent/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/apps/customer-ai-super-agent/components/ui/select';
import { UserProfile } from '@/apps/customer-ai-super-agent/types/user';
import { User, Mail, DollarSign, PiggyBank, Shield, ArrowRight, TrendingUp, MessageSquare, Sparkles, Target } from 'lucide-react';

interface ProfileFormProps {
  initialProfile: UserProfile;
  onComplete: (profile: UserProfile) => void;
}

export const ProfileForm = ({ initialProfile, onComplete }: ProfileFormProps) => {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [step, setStep] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) setStep(step + 1);
    else onComplete(profile);
  };

  const updateProfile = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 gradient-navy">
      <Card className={`w-full ${step === 0 ? 'max-w-2xl' : 'max-w-md'} glass-card border-0 shadow-2xl`}>
        {step === 0 ? (
          <>
            <CardHeader className="text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl gradient-primary mx-auto flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-primary-foreground" />
              </div>
              <CardTitle className="text-3xl font-bold">Welcome to Customer AI Super Agent</CardTitle>
              <CardDescription className="text-base">
                Your personal AI-powered financial assistant
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <section className="space-y-2">
                <h3 className="font-semibold text-foreground">What is this?</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  A conversational assistant that provides personalized financial guidance based on
                  your profile — budgeting, saving, investing, and financial planning tailored to
                  your income, age, and risk tolerance.
                </p>
              </section>

              <section className="space-y-3">
                <h3 className="font-semibold text-foreground">How it works</h3>
                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-muted/50 border border-border space-y-2">
                    <Target className="w-5 h-5 text-primary" />
                    <p className="text-xs font-medium text-foreground">1. Share your profile</p>
                    <p className="text-xs text-muted-foreground">Quick 3-step setup with your basic financial details.</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50 border border-border space-y-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <p className="text-xs font-medium text-foreground">2. AI personalizes</p>
                    <p className="text-xs text-muted-foreground">Your context is sent securely with each question.</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50 border border-border space-y-2">
                    <MessageSquare className="w-5 h-5 text-primary" />
                    <p className="text-xs font-medium text-foreground">3. Chat & learn</p>
                    <p className="text-xs text-muted-foreground">Ask anything and get tailored, helpful answers.</p>
                  </div>
                </div>
              </section>

              <p className="text-xs text-muted-foreground text-center">
                For educational purposes only — not a substitute for professional financial advice.
              </p>

              <Button onClick={() => setStep(1)} className="w-full gradient-primary">
                Get Started <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </>
        ) : (
          <>
            <CardHeader className="text-center space-y-2">
              <div className="flex justify-center gap-2 mb-4">
                {[1, 2, 3].map((s) => (
                  <div key={s} className={`w-3 h-3 rounded-full transition-all ${s <= step ? 'bg-primary scale-110' : 'bg-muted'}`} />
                ))}
              </div>
              <CardTitle className="text-2xl font-bold">
                {step === 1 && 'Personal Details'}
                {step === 2 && 'Financial Overview'}
                {step === 3 && 'Risk Assessment'}
              </CardTitle>
              <CardDescription>
                {step === 1 && 'Let us know a bit about you'}
                {step === 2 && 'Help us understand your finances'}
                {step === 3 && 'Define your investment comfort level'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="name" className="flex items-center gap-2"><User className="w-4 h-4" /> Full Name</Label>
                      <Input id="name" placeholder="John Doe" value={profile.name} onChange={(e) => updateProfile('name', e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="flex items-center gap-2"><Mail className="w-4 h-4" /> Email</Label>
                      <Input id="email" type="email" placeholder="you@example.com" value={profile.email} onChange={(e) => updateProfile('email', e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="age">Age</Label>
                      <Input id="age" type="number" placeholder="30" value={profile.age} onChange={(e) => updateProfile('age', e.target.value)} required min={18} max={120} />
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="income" className="flex items-center gap-2"><DollarSign className="w-4 h-4" /> Monthly Income</Label>
                      <Input id="income" type="text" placeholder="$5,000" value={profile.monthlyIncome} onChange={(e) => updateProfile('monthlyIncome', e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="savings" className="flex items-center gap-2"><PiggyBank className="w-4 h-4" /> Total Savings</Label>
                      <Input id="savings" type="text" placeholder="$25,000" value={profile.savings} onChange={(e) => updateProfile('savings', e.target.value)} required />
                    </div>
                  </>
                )}

                {step === 3 && (
                  <div className="space-y-2">
                    <Label htmlFor="risk" className="flex items-center gap-2"><Shield className="w-4 h-4" /> Risk Profile</Label>
                    <Select value={profile.riskProfile} onValueChange={(value) => updateProfile('riskProfile', value as UserProfile['riskProfile'])} required>
                      <SelectTrigger><SelectValue placeholder="Select your risk tolerance" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conservative"><div className="flex flex-col"><span className="font-medium">Conservative</span><span className="text-xs text-muted-foreground">Prefer stability over high returns</span></div></SelectItem>
                        <SelectItem value="moderate"><div className="flex flex-col"><span className="font-medium">Moderate</span><span className="text-xs text-muted-foreground">Balance between risk and reward</span></div></SelectItem>
                        <SelectItem value="aggressive"><div className="flex flex-col"><span className="font-medium">Aggressive</span><span className="text-xs text-muted-foreground">Willing to take risks for higher returns</span></div></SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <Button type="submit" className="w-full gradient-primary">
                  {step < 3 ? (<>Continue <ArrowRight className="w-4 h-4 ml-2" /></>) : 'Start Chatting'}
                </Button>
              </form>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
};
