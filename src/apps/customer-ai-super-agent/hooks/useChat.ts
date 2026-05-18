import { useState, useCallback } from 'react';
import { supabase } from '@/apps/customer-ai-super-agent/integrations/supabase/client';
import { UserProfile, ChatMessage } from '@/apps/customer-ai-super-agent/types/user';

export const useChat = (userProfile: UserProfile) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() =>
    `${userProfile.email || 'guest'}-${Date.now().toString(36)}`
  );

  const sendMessage = useCallback(async (query: string) => {
    if (!query.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('lyzr-chat', {
        body: { user: userProfile, query, sessionId },
      });

      if (error) throw error;

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response || data.message || JSON.stringify(data),
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an issue processing your request. Please try again.",
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [userProfile, sessionId]);

  return { messages, sendMessage, isLoading };
};
