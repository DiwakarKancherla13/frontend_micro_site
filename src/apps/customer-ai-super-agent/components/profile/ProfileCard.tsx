import { Card, CardContent, CardHeader, CardTitle } from '@/apps/customer-ai-super-agent/components/ui/card';
import { UserProfile } from '@/apps/customer-ai-super-agent/types/user';
import { User, Mail, Calendar, Wallet, PiggyBank, TrendingUp } from 'lucide-react';

interface ProfileCardProps {
  userProfile: UserProfile;
}

export const ProfileCard = ({ userProfile }: ProfileCardProps) => {
  const profileItems = [
    { icon: User, label: 'Name', value: userProfile.name },
    { icon: Mail, label: 'Email', value: userProfile.email },
    { icon: Calendar, label: 'Age', value: `${userProfile.age} years` },
    { icon: Wallet, label: 'Monthly Income', value: `$${Number(userProfile.monthlyIncome).toLocaleString()}` },
    { icon: PiggyBank, label: 'Total Savings', value: `$${Number(userProfile.savings).toLocaleString()}` },
    { icon: TrendingUp, label: 'Risk Profile', value: userProfile.riskProfile, capitalize: true },
  ];

  return (
    <Card className="w-80 border-border/50 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <User className="w-4 h-4 text-primary-foreground" />
          </div>
          My Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {profileItems.map(({ icon: Icon, label, value, capitalize }) => (
          <div key={label} className="flex items-center gap-3 text-sm">
            <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">{label}:</span>
            <span className={`font-medium ml-auto text-right ${capitalize ? 'capitalize' : ''}`}>
              {value}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
