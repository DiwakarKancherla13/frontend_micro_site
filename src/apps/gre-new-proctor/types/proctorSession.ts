export interface ProctorSession {
  sessionId: string;
  candidateName: string;
  createdAt: Date;
  isProctorConnected: boolean;
}

export interface StepData {
  stepNumber: number;
  stepTitle: string;
  images: string[];
  llmResponse: string;
  llmPassed: boolean;
  status: 'pending' | 'waiting_approval' | 'approved' | 'retry';
  timestamp: Date;
}

export interface ProctorDecision {
  stepNumber: number;
  decision: 'approve' | 'retry';
  timestamp: Date;
  proctorMessage?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'candidate' | 'proctor';
  content: string;
  timestamp: Date;
}

export type RealtimeEventType =
  | 'proctor_joined'
  | 'proctor_left'
  | 'candidate_joined'
  | 'step_update'
  | 'proctor_decision'
  | 'chat_message'
  | 'video_stream_offer'
  | 'video_stream_answer'
  | 'ice_candidate';

export interface RealtimeEvent {
  type: RealtimeEventType;
  payload: any;
  timestamp: Date;
}

export interface StepUpdatePayload {
  stepNumber: number;
  stepTitle: string;
  images: string[];
  llmResponse: string;
  llmPassed: boolean;
}

export interface ProctorDecisionPayload {
  stepNumber: number;
  decision: 'approve' | 'retry';
  message?: string;
}

export interface ChatMessagePayload {
  sender: 'candidate' | 'proctor';
  content: string;
}

export function generateSessionId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const segments = [3, 3, 3];
  return segments
    .map(len =>
      Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
    )
    .join('-');
}
