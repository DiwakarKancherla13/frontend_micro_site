import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export function Timer({ startTime }: { startTime: Date | null }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!startTime) return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  if (!startTime) return null;
  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border border-border">
      <Clock className="w-4 h-4 text-primary" />
      <span className="font-mono text-sm font-medium text-foreground">
        {mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}
      </span>
    </div>
  );
}
