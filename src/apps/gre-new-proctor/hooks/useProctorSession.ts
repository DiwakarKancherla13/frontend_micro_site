import { useState, useCallback, useEffect, useRef } from 'react';
import { supabase } from '@/apps/gre-new-proctor/integrations/supabase/client';
import {
  ProctorSession,
  StepData,
  ChatMessage,
  ProctorDecision,
  StepUpdatePayload,
  ProctorDecisionPayload,
  ChatMessagePayload,
  generateSessionId,
} from '@/apps/gre-new-proctor/types/proctorSession';
import { RealtimeChannel } from '@supabase/supabase-js';

interface UseProctorSessionOptions {
  role: 'candidate' | 'proctor';
  sessionId?: string;
  candidateName?: string;
}

export function useProctorSession({ role, sessionId: providedSessionId, candidateName }: UseProctorSessionOptions) {
  const [session, setSession] = useState<ProctorSession | null>(null);
  const [stepData, setStepData] = useState<StepData[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isProctorConnected, setIsProctorConnected] = useState(false);
  const [waitingForApproval, setWaitingForApproval] = useState(false);
  const [currentDecision, setCurrentDecision] = useState<ProctorDecision | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const sessionIdRef = useRef<string>(providedSessionId || '');

  const initializeSession = useCallback(() => {
    if (role === 'candidate') {
      const newSessionId = generateSessionId();
      sessionIdRef.current = newSessionId;
      setSession({
        sessionId: newSessionId,
        candidateName: candidateName || 'Candidate',
        createdAt: new Date(),
        isProctorConnected: false,
      });
      return newSessionId;
    } else if (providedSessionId) {
      sessionIdRef.current = providedSessionId;
      setSession({
        sessionId: providedSessionId,
        candidateName: '',
        createdAt: new Date(),
        isProctorConnected: false,
      });
      return providedSessionId;
    }
    return '';
  }, [role, providedSessionId, candidateName]);

  const connectToChannel = useCallback((sessionId: string) => {
    if (channelRef.current) channelRef.current.unsubscribe();

    const channelName = `proctor-session:${sessionId}`;
    const channel = supabase.channel(channelName, {
      config: { broadcast: { self: false }, presence: { key: role } },
    });

    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState();
      const hasProctor = 'proctor' in state;
      setIsProctorConnected(hasProctor);
      if (role === 'candidate') {
        setSession(prev => prev ? { ...prev, isProctorConnected: hasProctor } : prev);
      }
    });

    channel.on('presence', { event: 'join' }, ({ key }) => {
      if (key === 'proctor') {
        setIsProctorConnected(true);
        if (role === 'candidate') {
          setSession(prev => prev ? { ...prev, isProctorConnected: true } : prev);
        }
      }
    });

    channel.on('presence', { event: 'leave' }, ({ key }) => {
      if (key === 'proctor') {
        setIsProctorConnected(false);
        if (role === 'candidate') {
          setSession(prev => prev ? { ...prev, isProctorConnected: false } : prev);
        }
      }
    });

    channel.on('broadcast', { event: 'step_update' }, ({ payload }) => {
      const stepPayload = payload as StepUpdatePayload;
      setStepData(prev => {
        const existing = prev.findIndex(s => s.stepNumber === stepPayload.stepNumber);
        const newData: StepData = {
          stepNumber: stepPayload.stepNumber,
          stepTitle: stepPayload.stepTitle,
          images: stepPayload.images,
          llmResponse: stepPayload.llmResponse,
          llmPassed: stepPayload.llmPassed,
          status: 'waiting_approval',
          timestamp: new Date(),
        };
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = newData;
          return updated;
        }
        return [...prev, newData];
      });
    });

    channel.on('broadcast', { event: 'proctor_decision' }, ({ payload }) => {
      const decisionPayload = payload as ProctorDecisionPayload;
      const decision: ProctorDecision = {
        stepNumber: decisionPayload.stepNumber,
        decision: decisionPayload.decision,
        timestamp: new Date(),
        proctorMessage: decisionPayload.message,
      };
      setCurrentDecision(decision);
      setWaitingForApproval(false);
      setStepData(prev => prev.map(s =>
        s.stepNumber === decisionPayload.stepNumber
          ? { ...s, status: decisionPayload.decision === 'approve' ? 'approved' : 'retry' }
          : s
      ));
    });

    channel.on('broadcast', { event: 'chat_message' }, ({ payload }) => {
      const chatPayload = payload as ChatMessagePayload;
      const newMessage: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random()}`,
        sender: chatPayload.sender,
        content: chatPayload.content,
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, newMessage]);
    });

    channel.on('broadcast', { event: 'candidate_info' }, ({ payload }) => {
      if (role === 'proctor') {
        setSession(prev => prev ? { ...prev, candidateName: payload.name } : prev);
      }
    });

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        setIsConnected(true);
        await channel.track({ role, joined_at: new Date().toISOString() });
        if (role === 'candidate' && candidateName) {
          channel.send({
            type: 'broadcast',
            event: 'candidate_info',
            payload: { name: candidateName },
          });
        }
      }
    });

    channelRef.current = channel;
  }, [role, candidateName]);

  const sendStepUpdate = useCallback((data: StepUpdatePayload) => {
    if (!channelRef.current) return;
    setWaitingForApproval(true);
    setCurrentDecision(null);
    channelRef.current.send({ type: 'broadcast', event: 'step_update', payload: data });
  }, []);

  const sendProctorDecision = useCallback((data: ProctorDecisionPayload) => {
    if (!channelRef.current) return;
    channelRef.current.send({ type: 'broadcast', event: 'proctor_decision', payload: data });
    setStepData(prev => prev.map(s =>
      s.stepNumber === data.stepNumber
        ? { ...s, status: data.decision === 'approve' ? 'approved' : 'retry' }
        : s
    ));
  }, []);

  const sendChatMessage = useCallback((content: string) => {
    if (!channelRef.current) return;
    const payload: ChatMessagePayload = { sender: role, content };
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random()}`,
      sender: role,
      content,
      timestamp: new Date(),
    };
    setChatMessages(prev => [...prev, newMessage]);
    channelRef.current.send({ type: 'broadcast', event: 'chat_message', payload });
  }, [role]);

  useEffect(() => {
    return () => {
      if (channelRef.current) channelRef.current.unsubscribe();
    };
  }, []);

  return {
    session,
    sessionId: sessionIdRef.current,
    stepData,
    chatMessages,
    isConnected,
    isProctorConnected,
    waitingForApproval,
    currentDecision,
    initializeSession,
    connectToChannel,
    sendStepUpdate,
    sendProctorDecision,
    sendChatMessage,
  };
}
