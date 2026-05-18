import { Check, AlertCircle, Loader2, Circle } from 'lucide-react';
import { StepStatus } from '@/apps/lending-origination-and-credit-assist/contexts/LoanApplicationContext';
import { cn } from '@/apps/lending-origination-and-credit-assist/lib/utils';

interface Step {
  label: string;
  status: StepStatus;
  completedAt?: Date;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
}

function StepIcon({ status }: { status: StepStatus }) {
  switch (status) {
    case 'completed':
      return (
        <div className="h-10 w-10 rounded-full bg-success flex items-center justify-center shadow-banking-sm">
          <Check className="h-5 w-5 text-success-foreground" />
        </div>
      );
    case 'in-progress':
      return (
        <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center shadow-banking-md animate-pulse-subtle">
          <Loader2 className="h-5 w-5 text-primary-foreground animate-spin" />
        </div>
      );
    case 'error':
      return (
        <div className="h-10 w-10 rounded-full bg-destructive flex items-center justify-center shadow-banking-sm">
          <AlertCircle className="h-5 w-5 text-destructive-foreground" />
        </div>
      );
    default:
      return (
        <div className="h-10 w-10 rounded-full bg-muted border-2 border-border flex items-center justify-center">
          <Circle className="h-4 w-4 text-muted-foreground" />
        </div>
      );
  }
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-border mx-10" />
        <div
          className="absolute top-5 left-0 h-0.5 gradient-primary mx-10 transition-all duration-500"
          style={{ width: `calc(${(currentStep / (steps.length - 1)) * 100}% - 5rem)` }}
        />
        {steps.map((step, index) => (
          <div
            key={index}
            className={cn(
              "flex flex-col items-center relative z-10",
              index <= currentStep ? "opacity-100" : "opacity-60"
            )}
          >
            <StepIcon status={step.status} />
            <span className={cn(
              "mt-2 text-sm font-medium text-center max-w-[100px]",
              step.status === 'completed' && "text-success",
              step.status === 'in-progress' && "text-primary",
              step.status === 'error' && "text-destructive",
              step.status === 'pending' && "text-muted-foreground"
            )}>
              {step.label}
            </span>
            {step.completedAt && (
              <span className="text-xs text-muted-foreground mt-1">
                {formatTime(step.completedAt)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
