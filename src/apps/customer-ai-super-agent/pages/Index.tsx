import { useState } from 'react';
import { ProfileForm } from '@/apps/customer-ai-super-agent/components/onboarding/ProfileForm';
import { ChatInterface } from '@/apps/customer-ai-super-agent/components/chat/ChatInterface';
import { UserProfile } from '@/apps/customer-ai-super-agent/types/user';

const emptyProfile: UserProfile = {
  name: '',
  email: '',
  age: '',
  monthlyIncome: '',
  savings: '',
  riskProfile: '',
};

const Index = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  if (!userProfile) {
    return <ProfileForm initialProfile={emptyProfile} onComplete={setUserProfile} />;
  }

  return <ChatInterface userProfile={userProfile} />;
};

export default Index;
