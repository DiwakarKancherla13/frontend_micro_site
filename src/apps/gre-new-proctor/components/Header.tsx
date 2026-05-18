import { GraduationCap, User, Eye } from 'lucide-react';
import { Timer } from './Timer';
import { ThemeToggle } from './ThemeToggle';
import { HowItWorksDialog } from './HowItWorksDialog';
import { Button } from '@/apps/gre-new-proctor/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuTrigger } from '@/apps/gre-new-proctor/components/ui/dropdown-menu';
import { useUser } from '@/apps/gre-new-proctor/contexts/UserContext';

interface HeaderProps {
  startTime: Date | null;
  isDark: boolean;
  onToggleTheme: () => void;
  sessionId?: string;
}

export function Header({ startTime, isDark, onToggleTheme, sessionId }: HeaderProps) {
  const { user } = useUser();

  const handleOpenProctorView = () => {
    const url = sessionId
      ? `/gre-new-proctor/proctor?session=${encodeURIComponent(sessionId)}`
      : '/gre-new-proctor/proctor';
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card/80 backdrop-blur-md">
      <div className="flex items-center justify-between h-16 px-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary text-primary-foreground"><GraduationCap className="w-6 h-6" /></div>
          <div>
            <h1 className="font-bold text-lg text-foreground">GRE Check-In</h1>
            <p className="text-xs text-muted-foreground">AI Proctored Session</p>
          </div>
        </div>
        <div className="flex items-center gap-4"><Timer startTime={startTime} /></div>
        <div className="flex items-center gap-2">
          <HowItWorksDialog role="candidate" />
          <Button variant="outline" size="sm" className="rounded-full gap-1.5 hidden sm:inline-flex" onClick={handleOpenProctorView}>
            <Eye className="w-4 h-4" />
            <span className="text-xs font-medium">Proctor View</span>
          </Button>
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full"><User className="w-5 h-5" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="font-medium">{user?.fullName}</span>
                  <span className="text-xs text-muted-foreground">{user?.email}</span>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
