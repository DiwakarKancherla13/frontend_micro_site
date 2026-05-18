import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/apps/lending-origination-and-credit-assist/contexts/AuthContext';
import { Logo } from '@/apps/lending-origination-and-credit-assist/components/Logo';
import { Button } from '@/apps/lending-origination-and-credit-assist/components/ui/button';
import { Input } from '@/apps/lending-origination-and-credit-assist/components/ui/input';
import { Label } from '@/apps/lending-origination-and-credit-assist/components/ui/label';
import { Mail, User, ArrowRight, Shield, CheckCircle } from 'lucide-react';

const BASE = '/lending-origination-and-credit-assist';

export default function Login() {
  const navigate = useNavigate();
  const { setUserDetails } = useAuth();
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedName) { setError('Please enter your name.'); return; }
    if (!emailRegex.test(trimmedEmail)) { setError('Please enter a valid email address.'); return; }
    setUserDetails(trimmedName, trimmedEmail);
    navigate(`${BASE}/dashboard`);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const securityFeatures = ['Bank-grade encryption', 'Secure document handling', 'Real-time fraud detection'];

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md animate-fade-in">
          <div className="mb-8">
            <Logo size="large" />
            <h1 className="mt-6 text-2xl font-bold text-foreground">Welcome</h1>
            <p className="mt-2 text-muted-foreground">Enter your details to access the loan eligibility dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="name" name="name" type="text" placeholder="John Doe" value={formData.name} onChange={handleInputChange} className="pl-10" maxLength={100} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="email" name="email" type="email" placeholder="you@company.com" value={formData.email} onChange={handleInputChange} className="pl-10" maxLength={255} required />
              </div>
            </div>

            {error && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg">{error}</div>
            )}

            <Button type="submit" variant="banking" size="lg" className="w-full">
              Continue
              <ArrowRight className="h-5 w-5" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">Your details are kept private and secure</p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 gradient-hero text-primary-foreground p-12 items-center justify-center">
        <div className="max-w-lg animate-slide-up">
          <div className="h-16 w-16 rounded-2xl bg-primary-foreground/10 backdrop-blur flex items-center justify-center mb-8">
            <Shield className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Secure Loan Eligibility Assessment</h2>
          <p className="text-lg text-primary-foreground/80 mb-8">
            Our intelligent platform analyzes your financial documents and provides instant eligibility decisions with bank-grade security.
          </p>
          <div className="space-y-4">
            {securityFeatures.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="h-6 w-6 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <CheckCircle className="h-4 w-4" />
                </div>
                <span className="text-primary-foreground/90">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
