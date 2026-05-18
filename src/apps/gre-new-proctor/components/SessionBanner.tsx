import { useState } from 'react';
import { Copy, Check, Users, Wifi, WifiOff } from 'lucide-react';
import { Button } from '@/apps/gre-new-proctor/components/ui/button';
import { Badge } from '@/apps/gre-new-proctor/components/ui/badge';
import { toast } from '@/apps/gre-new-proctor/hooks/use-toast';

export function SessionBanner({ sessionId, isProctorConnected, isConnected }: { sessionId: string; isProctorConnected: boolean; isConnected: boolean }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sessionId);
      setCopied(true);
      toast({ title: 'Session ID Copied', description: 'Share this ID with your proctor' });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: 'Copy Failed', variant: 'destructive' });
    }
  };
  return (
    <div className="bg-card border-b border-border px-4 py-2">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Session ID:</span>
          <code className="bg-muted px-3 py-1 rounded-md font-mono text-lg font-bold tracking-widest">{sessionId}</code>
          <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8">
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>
        <div className="flex items-center gap-3">
          {isConnected
            ? <Badge variant="outline" className="gap-1"><Wifi className="w-3 h-3" />Connected</Badge>
            : <Badge variant="destructive" className="gap-1"><WifiOff className="w-3 h-3" />Connecting...</Badge>}
          {isProctorConnected
            ? <Badge variant="default" className="gap-1 bg-green-600"><Users className="w-3 h-3" />Proctor Online</Badge>
            : <Badge variant="secondary" className="gap-1"><Users className="w-3 h-3" />Waiting for Proctor</Badge>}
        </div>
      </div>
    </div>
  );
}
