import { Moon, Sun } from 'lucide-react';
import { Button } from '@/apps/gre-new-proctor/components/ui/button';

export function ThemeToggle({ isDark, onToggle }: { isDark: boolean; onToggle: () => void }) {
  return (
    <Button variant="outline" size="icon" onClick={onToggle} className="rounded-full">
      {isDark ? <Sun className="w-4 h-4 text-warning" /> : <Moon className="w-4 h-4 text-primary" />}
    </Button>
  );
}
