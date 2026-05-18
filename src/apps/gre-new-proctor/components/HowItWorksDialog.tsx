import { HelpCircle } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/apps/gre-new-proctor/components/ui/sheet';
import { Button } from '@/apps/gre-new-proctor/components/ui/button';
import { ScrollArea } from '@/apps/gre-new-proctor/components/ui/scroll-area';

export function HowItWorksDialog({ role = 'candidate' }: { role?: 'candidate' | 'proctor' }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-full gap-1.5">
          <HelpCircle className="w-4 h-4" />
          <span className="text-xs font-medium">How It Works</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="p-0 w-[340px] sm:w-[380px] flex flex-col">
        <SheetHeader className="px-4 pt-5 pb-3 border-b border-border">
          <SheetTitle>How It Works — {role === 'proctor' ? 'Proctor' : 'Candidate'}</SheetTitle>
          <SheetDescription>Quick reference for your session.</SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1 px-4 pb-6 pt-3">
          <p className="text-sm text-muted-foreground">
            AI-assisted remote proctoring with a human supervisor. AI agents analyze the camera feed
            and a live proctor gives final approval via real-time video.
          </p>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
