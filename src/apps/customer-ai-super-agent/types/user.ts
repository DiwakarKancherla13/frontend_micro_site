export interface UserProfile {
  name: string;
  email: string;
  age: string;
  monthlyIncome: string;
  savings: string;
  riskProfile: 'conservative' | 'moderate' | 'aggressive' | '';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
