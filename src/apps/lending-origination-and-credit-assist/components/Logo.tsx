import { Shield } from 'lucide-react';

export function Logo({ size = 'default' }: { size?: 'small' | 'default' | 'large' }) {
  const sizeClasses = {
    small: 'h-8 w-8',
    default: 'h-10 w-10',
    large: 'h-14 w-14',
  };
  const textClasses = {
    small: 'text-lg',
    default: 'text-xl',
    large: 'text-2xl',
  };

  return (
    <div className="flex items-center gap-3">
      <div className={`${sizeClasses[size]} gradient-primary rounded-lg flex items-center justify-center shadow-banking-md`}>
        <Shield className="h-1/2 w-1/2 text-primary-foreground" />
      </div>
      <span className={`${textClasses[size]} font-bold text-foreground tracking-tight`}>
        LoanSecure
      </span>
    </div>
  );
}
