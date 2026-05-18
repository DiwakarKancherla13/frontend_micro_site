import { useState, useRef, useEffect } from 'react';
import { Button } from '@/apps/customer-ai-super-agent/components/ui/button';
import { Input } from '@/apps/customer-ai-super-agent/components/ui/input';
import { ScrollArea } from '@/apps/customer-ai-super-agent/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/apps/customer-ai-super-agent/components/ui/avatar';
import { Card } from '@/apps/customer-ai-super-agent/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/apps/customer-ai-super-agent/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/apps/customer-ai-super-agent/components/ui/dialog';
import { useChat } from '@/apps/customer-ai-super-agent/hooks/useChat';
import { UserProfile, ChatMessage } from '@/apps/customer-ai-super-agent/types/user';
import { Send, Bot, User, Loader2, TrendingUp, HelpCircle, LifeBuoy } from 'lucide-react';
import { ProfileCard } from '@/apps/customer-ai-super-agent/components/profile/ProfileCard';

interface ChatInterfaceProps {
  userProfile: UserProfile;
}

export const ChatInterface = ({ userProfile }: ChatInterfaceProps) => {
  const { messages, sendMessage, isLoading } = useChat(userProfile);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      sendMessage(input);
      setInput('');
    }
  };

  const quickQuestions = [
    "What's the best way to start investing?",
    "How much should I save for emergencies?",
    "Should I pay off debt or invest?",
    "I'm so stressed, I lost all my money",
  ];

  return (
    <div className="customer-ai-super-agent-root flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between px-6 py-4 border-b bg-card">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-lg">Financial AI</h1>
            <p className="text-xs text-muted-foreground">Your personal finance advisor</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <HelpCircle className="w-4 h-4" />
                <span className="hidden sm:inline">How It Works</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  About Financial AI
                </DialogTitle>
                <DialogDescription>Your personal AI-powered financial assistant</DialogDescription>
              </DialogHeader>
              <div className="space-y-5 text-sm">
                <section>
                  <h3 className="font-semibold text-base mb-2 text-foreground">What is this?</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Financial AI is a conversational assistant that provides personalized financial
                    guidance based on your profile. It helps you understand budgeting, saving,
                    investing, and financial planning concepts tailored to your situation, income,
                    and risk tolerance.
                  </p>
                </section>
                <section>
                  <h3 className="font-semibold text-base mb-2 text-foreground">How it works</h3>
                  <ol className="list-decimal list-inside space-y-2 text-muted-foreground leading-relaxed">
                    <li><span className="font-medium text-foreground">Profile Setup:</span> Share basic details — name, age, income, savings, and risk profile.</li>
                    <li><span className="font-medium text-foreground">Personalized Context:</span> Your profile is sent securely with each question so the AI tailors responses.</li>
                    <li><span className="font-medium text-foreground">AI-Powered Answers:</span> Questions are processed by a specialized financial AI agent.</li>
                    <li><span className="font-medium text-foreground">Continuous Conversation:</span> Ask follow-ups in the same session for connected insights.</li>
                  </ol>
                </section>
                <section>
                  <h3 className="font-semibold text-base mb-2 text-foreground">How to use</h3>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground leading-relaxed">
                    <li>Type any financial question into the input box and press send.</li>
                    <li>Use the suggested quick-question cards to get started.</li>
                    <li>Click your name in the top-right to view your profile.</li>
                    <li>Ask about budgeting, saving, investing, debt, credit, or planning.</li>
                  </ul>
                </section>
                <section className="bg-muted/50 border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-base mb-2 text-foreground">Important Note</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Educational information only — not a substitute for professional financial advice.
                  </p>
                </section>
                <section className="border border-primary/30 bg-primary/5 rounded-lg p-4">
                  <h3 className="font-semibold text-base mb-2 text-foreground flex items-center gap-2">
                    <LifeBuoy className="w-4 h-4 text-primary" />
                    Human Escalation
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    If the AI detects signs of stress or frustration, your conversation will be
                    escalated to a human advisor. You can also explicitly ask to "speak to a human"
                    at any point.
                  </p>
                </section>
              </div>
            </DialogContent>
          </Dialog>
          <Popover>
            <PopoverTrigger asChild>
              <button className="text-right hidden sm:block cursor-pointer hover:opacity-80 transition-opacity">
                <p className="text-sm font-medium">{userProfile.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{userProfile.riskProfile} investor</p>
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="p-0 w-auto border-0">
              <ProfileCard userProfile={userProfile} />
            </PopoverContent>
          </Popover>
        </div>
      </header>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-12 space-y-6">
              <div className="w-20 h-20 rounded-2xl gradient-primary mx-auto flex items-center justify-center">
                <Bot className="w-10 h-10 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold mb-2">Welcome, {userProfile.name}!</h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  I'm your AI-powered financial assistant. Ask me anything about budgeting,
                  investing, savings, or financial planning.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
                {quickQuestions.map((question, i) => (
                  <Card key={i} className="p-3 cursor-pointer hover:bg-accent transition-colors text-left text-sm" onClick={() => sendMessage(question)}>
                    {question}
                  </Card>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} userName={userProfile.name} />
          ))}

          {isLoading && (
            <div className="flex items-start gap-3">
              <Avatar className="w-8 h-8 gradient-primary">
                <AvatarFallback className="bg-transparent">
                  <Bot className="w-4 h-4 text-primary-foreground" />
                </AvatarFallback>
              </Avatar>
              <Card className="px-4 py-3 max-w-[80%]">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </Card>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t bg-card p-4">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex gap-3">
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about your finances..." className="flex-1" disabled={isLoading} />
          <Button type="submit" disabled={!input.trim() || isLoading} className="gradient-primary">
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
};

const MessageBubble = ({ message, userName: _userName }: { message: ChatMessage; userName: string }) => {
  const isUser = message.role === 'user';
  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <Avatar className={`w-8 h-8 ${isUser ? 'bg-secondary' : 'gradient-primary'}`}>
        <AvatarFallback className="bg-transparent">
          {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-primary-foreground" />}
        </AvatarFallback>
      </Avatar>
      <Card className={`px-4 py-3 max-w-[80%] ${isUser ? 'bg-primary text-primary-foreground' : 'bg-card'}`}>
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        <p className={`text-xs mt-2 ${isUser ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </Card>
    </div>
  );
};
