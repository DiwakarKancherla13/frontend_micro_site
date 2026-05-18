export type StepStatus = 'pending' | 'inProgress' | 'success' | 'failure';

export interface Step {
  id: number;
  title: string;
  status: StepStatus;
  apiEndpoint: string;
}

export interface Message {
  id: string;
  type: 'system' | 'user';
  content: string;
  timestamp: Date;
  imageData?: string;
}

export interface CapturePayload {
  imgBase64: string;
  timestamp: string;
  step: string;
}

export interface Detection {
  item: string;
  status: 'clear' | 'detected';
}

export interface ProctorState {
  currentStep: number;
  steps: Step[];
  messages: Message[];
  detections: Detection[];
  isLoading: boolean;
  startTime: Date | null;
  isCompleted: boolean;
}
