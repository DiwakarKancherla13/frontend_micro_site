import { Shield } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-muted/50 border-t border-border px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Left side - Powered by section */}
        <div className="flex flex-col items-start gap-2">
          <span className="text-xs text-muted-foreground font-semibold">Powered by</span>
          <img 
            src="/flowise_white.png" 
            alt="Powered by logo" 
            className="h-8 rounded object-contain"
          />
        </div>
        
        {/* Center - Security message */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground flex-1 justify-center">
          <Shield className="h-3.5 w-3.5" />
          <span>
            Never share your OTP, PIN, or passwords. This assistant is for informational purposes only.
          </span>
        </div>
      </div>
    </footer>
  );
};
