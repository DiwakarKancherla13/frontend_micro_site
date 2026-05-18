import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/apps/contact-centre-reimagination/components/ui/sheet';
import { ScrollArea } from '@/apps/contact-centre-reimagination/components/ui/scroll-area';
import { Mic, PhoneCall, MessageSquare, UserPlus, PhoneOff, Sparkles, HelpCircle } from 'lucide-react';

interface HowItWorksDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const steps = [
  { icon: PhoneCall, title: '1. Start a call', text: 'Tap the large microphone button on the home screen. Allow microphone access when your browser asks.' },
  { icon: Mic, title: '2. Speak naturally', text: 'Once connected, just talk. The AI agent listens and replies in real time using voice.' },
  { icon: MessageSquare, title: '3. Ask your question', text: 'The agent answers from an approved knowledge base — support hours, refunds, billing disputes, policy info, claim status, and more.' },
  { icon: UserPlus, title: '4. Need a human? Just say so', text: 'Say "I want to speak to a human" anytime. The agent will collect your details and raise an escalation.' },
  { icon: PhoneOff, title: '5. End the call', text: 'Tap the red End button in the header to disconnect when you are done.' },
];

const buttonStates = [
  { label: 'Gray', meaning: 'Idle — tap to start a call' },
  { label: 'Spinner', meaning: 'Connecting to the agent' },
  { label: 'Pulsing Blue', meaning: 'Mic is live — speak now' },
  { label: 'Waveform', meaning: 'Agent is speaking' },
];

const sampleQuestions = [
  'What are your customer support working hours?',
  'How long does it take to process a refund?',
  'Am I eligible for a refund?',
  'I was charged incorrectly, what should I do?',
  'How can I raise a complaint?',
  'Can I speak to a human agent?',
];

export const HowItWorksDialog = ({ open, onOpenChange }: HowItWorksDialogProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[340px] sm:w-[380px] sm:max-w-[380px] p-0 bg-background border-l border-border flex flex-col">
        <SheetHeader className="px-5 pt-5 pb-3 border-b border-border">
          <SheetTitle className="flex items-center gap-2 text-base">
            <Sparkles className="w-4 h-4 text-primary" />
            How It Works
          </SheetTitle>
          <SheetDescription className="text-xs">
            Quick companion guide for using the AI Voice Contact Center.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1 px-5 py-4">
          <div className="space-y-5">
            <section>
              <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">Quick Start</h3>
              <div className="space-y-2">
                {steps.map((step) => (
                  <div key={step.title} className="flex gap-2.5 p-2.5 rounded-lg bg-muted/50 border border-border">
                    <div className="w-7 h-7 shrink-0 rounded-md gradient-primary flex items-center justify-center">
                      <step.icon className="w-3.5 h-3.5 text-primary-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-xs text-foreground">{step.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">Button States</h3>
              <div className="space-y-1.5">
                {buttonStates.map((s) => (
                  <div key={s.label} className="p-2 rounded-md bg-muted/50 border border-border">
                    <p className="font-medium text-xs text-foreground">{s.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{s.meaning}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wide flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-primary" />
                Try Asking
              </h3>
              <ul className="space-y-1.5">
                {sampleQuestions.map((q) => (
                  <li key={q} className="text-xs text-muted-foreground p-2 rounded-md bg-muted/30 border border-border leading-snug">
                    "{q}"
                  </li>
                ))}
              </ul>
            </section>

            <section className="p-3 rounded-lg bg-primary/5 border border-primary/20">
              <h3 className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5 uppercase tracking-wide">
                <UserPlus className="w-3.5 h-3.5 text-primary" />
                Talking to a Human
              </h3>
              <p className="text-xs text-muted-foreground leading-snug">
                Say <em>"I want to talk to a human"</em>. The agent will ask for your{' '}
                <strong className="text-foreground">name, contact, email, issue,</strong> and{' '}
                <strong className="text-foreground">preferred callback time</strong>, then send an escalation.
              </p>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
