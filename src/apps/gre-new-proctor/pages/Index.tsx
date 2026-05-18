import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/apps/gre-new-proctor/components/Header';
import { CameraFeed, CameraFeedHandle } from '@/apps/gre-new-proctor/components/CameraFeed';
import { SessionBanner } from '@/apps/gre-new-proctor/components/SessionBanner';
import { useProctorSession } from '@/apps/gre-new-proctor/hooks/useProctorSession';
import { useWebRTCStream } from '@/apps/gre-new-proctor/hooks/useWebRTCStream';
import { useTheme } from '@/apps/gre-new-proctor/hooks/useTheme';
import { useUser } from '@/apps/gre-new-proctor/contexts/UserContext';
import { toast } from '@/apps/gre-new-proctor/hooks/use-toast';
import { callLyzrAgent, callLyzrAgentForVideo } from '@/apps/gre-new-proctor/utils/lyzrAgentCaller';
import { Button } from '@/apps/gre-new-proctor/components/ui/button';
import { Input } from '@/apps/gre-new-proctor/components/ui/input';
import { Badge } from '@/apps/gre-new-proctor/components/ui/badge';
import { ScrollArea } from '@/apps/gre-new-proctor/components/ui/scroll-area';
import {
  Loader2,
  User,
  Bot,
  Send,
  Camera,
  Clock,
  Shield,
  CircleDot,
  Circle,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/apps/gre-new-proctor/lib/utils';

interface VerificationStep {
  id: number;
  title: string;
  status: 'pending' | 'in_progress' | 'approved' | 'retry' | 'waiting';
}

const VERIFICATION_STEPS: VerificationStep[] = [
  { id: 1, title: 'Welcome & Ready', status: 'pending' },
  { id: 2, title: 'ID Verification', status: 'pending' },
  { id: 3, title: 'Physical Items Check', status: 'pending' },
  { id: 4, title: 'Digital Items Check', status: 'pending' },
  { id: 5, title: 'Environment Scan', status: 'pending' },
  { id: 6, title: 'Room Scan', status: 'pending' },
  { id: 7, title: 'Desk Check', status: 'pending' },
  { id: 8, title: 'Mobile Check', status: 'pending' },
  { id: 9, title: 'Ear Check', status: 'pending' },
  { id: 10, title: 'Arm Check', status: 'pending' },
];

interface CandidateMessage {
  id: string;
  type: 'proctor' | 'system' | 'user';
  content: string;
  timestamp: Date;
  imageData?: string;
}

const Index = () => {
  const navigate = useNavigate();
  const { logout, user } = useUser();
  const { isDark, toggleTheme } = useTheme();
  const cameraRef = useRef<CameraFeedHandle>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<CandidateMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [waitingForProctor, setWaitingForProctor] = useState(false);
  const [startTime] = useState<Date>(new Date());
  const [steps, setSteps] = useState<VerificationStep[]>(VERIFICATION_STEPS);

  const updateStepStatus = (stepId: number, status: VerificationStep['status']) => {
    setSteps((prev) => prev.map((s) => (s.id === stepId ? { ...s, status } : s)));
  };

  const {
    sessionId,
    chatMessages,
    isConnected,
    isProctorConnected,
    currentDecision,
    initializeSession: initProctorSession,
    connectToChannel,
    sendStepUpdate,
    sendChatMessage,
  } = useProctorSession({ role: 'candidate', candidateName: user?.fullName });

  const { startStreaming, isStreaming } = useWebRTCStream({
    role: 'candidate',
    sessionId: sessionId || '',
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const newSessionId = initProctorSession();
    if (newSessionId) connectToChannel(newSessionId);
  }, [initProctorSession, connectToChannel]);

  useEffect(() => {
    const welcomeMsg: CandidateMessage = {
      id: `sys-${Date.now()}`,
      type: 'system',
      content: `👋 Hi ${user?.fullName || 'Candidate'}, Good Morning!`,
      timestamp: new Date(),
    };
    setMessages([welcomeMsg]);
    updateStepStatus(1, 'in_progress');
  }, [user?.fullName]);

  useEffect(() => {
    if (isProctorConnected && cameraRef.current) {
      const stream = cameraRef.current.getStream();
      if (stream && !isStreaming) {
        startStreaming(stream);
        toast({ title: '📹 Live Stream Started', description: 'Proctor can now see your camera feed' });
      }
    }
  }, [isProctorConnected, isStreaming, startStreaming]);

  useEffect(() => {
    chatMessages.forEach((msg) => {
      if (msg.sender === 'proctor') {
        const exists = messages.some((m) => m.id === msg.id);
        if (!exists) {
          setMessages((prev) => [
            ...prev,
            { id: msg.id, type: 'proctor', content: msg.content, timestamp: new Date(msg.timestamp) },
          ]);
          setWaitingForProctor(false);
        }
      }
    });
  }, [chatMessages, messages]);

  useEffect(() => {
    if (!currentDecision) return;
    if (currentDecision.decision === 'approve') {
      setMessages((prev) => [
        ...prev,
        {
          id: `decision-${Date.now()}`,
          type: 'system',
          content: `✅ Step ${currentDecision.stepNumber} approved by proctor. ${currentDecision.proctorMessage || ''}`,
          timestamp: new Date(),
        },
      ]);
      updateStepStatus(currentDecision.stepNumber, 'approved');
      const nextStep = currentDecision.stepNumber + 1;
      setCurrentStep(nextStep);
      if (nextStep <= 10) updateStepStatus(nextStep, 'in_progress');
      setWaitingForProctor(false);
      setIsLoading(false);
      toast({
        title: '✅ Step Approved',
        description: nextStep <= 10 ? `Moving to Step ${nextStep}` : 'Verification Complete!',
      });
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `decision-${Date.now()}`,
          type: 'system',
          content: `🔄 Please retry Step ${currentDecision.stepNumber}. ${currentDecision.proctorMessage || ''}`,
          timestamp: new Date(),
        },
      ]);
      setCurrentStep(currentDecision.stepNumber);
      updateStepStatus(currentDecision.stepNumber, 'in_progress');
      setWaitingForProctor(false);
      setIsLoading(false);
      toast({
        title: '🔄 Retry Requested',
        description: currentDecision.proctorMessage || 'Please retry this step',
        variant: 'destructive',
      });
    }
  }, [currentDecision]);

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, type: 'user', content: chatInput, timestamp: new Date() },
    ]);
    sendChatMessage(chatInput);
    setChatInput('');
  };

  const stepNames: Record<number, string> = {
    1: 'Welcome',
    2: 'ID Verification',
    3: 'Physical Items Check',
    4: 'Digital Items Check',
    5: 'Environment Scan',
    6: 'Room Scan',
    7: 'Desk Check',
    8: 'Mobile Check',
    9: 'Ear Check',
    10: 'Arm Check',
  };

  const handleCaptureAndSend = async () => {
    if (!cameraRef.current?.isCameraEnabled()) {
      toast({ title: 'Camera Required', description: 'Please turn on your camera to proceed.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    const isVideoStep = [5, 6, 8, 9, 10].includes(currentStep);

    if (isVideoStep) {
      toast({ title: 'Recording Started', description: "Follow proctor's instructions for 10 seconds..." });
      const frames = await cameraRef.current.captureVideoFrames(10000, 10, () => {});
      if (frames.length === 0) {
        toast({ title: 'Capture Failed', description: 'Could not capture frames.', variant: 'destructive' });
        setIsLoading(false);
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `capture-${Date.now()}`,
          type: 'user',
          content: `🎥 ${stepNames[currentStep]} - ${frames.length} frames captured`,
          timestamp: new Date(),
          imageData: frames[0],
        },
      ]);
      const aiResult = await callLyzrAgentForVideo(currentStep, frames, {
        expectedName: user?.fullName,
        email: user?.email,
      });
      setMessages((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, type: 'system', content: `🤖 AI Analysis: ${aiResult.response}`, timestamp: new Date() },
      ]);
      sendStepUpdate({
        stepNumber: currentStep,
        stepTitle: stepNames[currentStep],
        images: frames,
        llmResponse: aiResult.response,
        llmPassed: aiResult.passed,
      });
      toast({
        title: aiResult.passed ? '✅ AI Check Passed' : '⚠️ AI Check Flagged',
        description: 'Sent to proctor for final review...',
      });
    } else {
      const imageData = cameraRef.current?.captureFrame();
      if (!imageData) {
        toast({ title: 'Capture Failed', description: 'Could not capture image.', variant: 'destructive' });
        setIsLoading(false);
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `capture-${Date.now()}`,
          type: 'user',
          content: `📸 ${stepNames[currentStep]} image captured`,
          timestamp: new Date(),
          imageData,
        },
      ]);
      const aiResult = await callLyzrAgent(currentStep, imageData, { expectedName: user?.fullName });
      setMessages((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, type: 'system', content: `🤖 AI Analysis: ${aiResult.response}`, timestamp: new Date() },
      ]);
      sendStepUpdate({
        stepNumber: currentStep,
        stepTitle: stepNames[currentStep],
        images: [imageData],
        llmResponse: aiResult.response,
        llmPassed: aiResult.passed,
      });
      toast({
        title: aiResult.passed ? '✅ AI Check Passed' : '⚠️ AI Check Flagged',
        description: 'Sent to proctor for final review...',
      });
    }

    updateStepStatus(currentStep, 'waiting');
    setWaitingForProctor(true);
  };

  const stepTitles: Record<number, string> = {
    2: 'Verify Aadhaar Card',
    3: 'Verify Physical Items',
    4: 'Check Digital Items',
    5: 'Scan Environment',
    6: 'Scan Room',
    7: 'Check Desk',
    8: 'Check Mobile',
    9: 'Check Ears',
    10: 'Check Arms',
  };

  const showCaptureButton = currentStep >= 2 && currentStep <= 10 && !waitingForProctor && !isLoading;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {sessionId && (
        <SessionBanner sessionId={sessionId} isProctorConnected={isProctorConnected} isConnected={isConnected} />
      )}
      <Header startTime={startTime} isDark={isDark} onToggleTheme={toggleTheme} sessionId={sessionId} />

      {waitingForProctor && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-3">
          <div className="container mx-auto flex items-center justify-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
            <span className="text-amber-600 dark:text-amber-400 font-medium">Waiting for proctor...</span>
            <Badge variant="outline" className="gap-1">
              <Clock className="w-3 h-3" /> Step {currentStep}
            </Badge>
          </div>
        </div>
      )}

      <main className="container mx-auto p-4 lg:p-6 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 h-[calc(100vh-12rem)]">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-4 flex flex-col">
            <CameraFeed ref={cameraRef} detections={[]} />
            {showCaptureButton && (
              <div className="mt-4 pt-4 border-t border-border shrink-0">
                <Button onClick={handleCaptureAndSend} className="w-full rounded-xl gap-2 bg-green-600 hover:bg-green-700" size="lg">
                  <Camera className="w-5 h-5" />
                  Capture & {stepTitles[currentStep] || 'Verify'}
                </Button>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  {currentStep >= 5 ? 'Records for 10 seconds' : 'Hold item visible to camera'}
                </p>
              </div>
            )}
          </div>

          <div className="bg-card rounded-2xl border border-border shadow-sm p-4 flex flex-col overflow-hidden">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Bot className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground">Proctor Assistant</h2>
                <p className="text-xs text-muted-foreground">
                  {isProctorConnected ? 'Monitoring your session' : 'Connecting to proctor...'}
                </p>
              </div>
            </div>

            <ScrollArea className="flex-1 min-h-0">
              <div className="space-y-3 pr-2">
                {messages
                  .filter((m) => !m.content.includes('🤖 AI Analysis'))
                  .map((message) => (
                    <div
                      key={message.id}
                      className={cn('flex gap-3', message.type === 'user' ? 'flex-row-reverse' : 'flex-row')}
                    >
                      <div
                        className={cn(
                          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1',
                          message.type === 'user' ? 'bg-primary text-primary-foreground' : 'bg-blue-500/10 text-blue-500',
                        )}
                      >
                        {message.type === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </div>
                      <div
                        className={cn(
                          'flex-1 rounded-2xl p-4',
                          message.type === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted/60 border border-border',
                        )}
                      >
                        {message.imageData && (
                          <div className="mb-2">
                            <img
                              src={message.imageData}
                              alt="Captured frame"
                              className="w-full max-w-[180px] rounded-lg border border-border/50"
                            />
                          </div>
                        )}
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</div>
                        <div className="text-[10px] mt-2 opacity-60">
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))}

                {isLoading && (
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="flex-1 bg-muted/60 border border-border rounded-2xl p-4">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">Processing...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            <div className="mt-3 pt-3 border-t border-border">
              <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-2">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type your response..."
                  className="flex-1 rounded-full bg-muted/50 border-border h-10"
                />
                <Button type="submit" size="icon" disabled={!chatInput.trim()} className="rounded-full h-10 w-10 bg-blue-500 hover:bg-blue-600">
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border shadow-sm p-4 flex flex-col overflow-hidden">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-muted">
                <Shield className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground">Verification Progress</h2>
                <p className="text-xs text-muted-foreground">Step {currentStep} of {steps.length}</p>
              </div>
            </div>

            <ScrollArea className="flex-1">
              <div className="relative pl-4">
                {steps.map((step, index) => {
                  const isLast = index === steps.length - 1;
                  const isActive = step.status === 'in_progress' || step.status === 'waiting';
                  const isCompleted = step.status === 'approved';
                  return (
                    <div key={step.id} className="relative pb-4">
                      {!isLast && (
                        <div className={cn('absolute left-[11px] top-8 w-0.5 h-[calc(100%-16px)]', isCompleted ? 'bg-green-500' : 'bg-border')} />
                      )}
                      <div
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-xl transition-all',
                          isActive && 'bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30',
                          isCompleted && 'bg-green-50 dark:bg-green-500/5',
                          !isActive && !isCompleted && 'bg-muted/30',
                        )}
                      >
                        <div className={cn(
                          'relative z-10 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center border-2',
                          isCompleted && 'bg-green-500 border-green-500',
                          isActive && 'bg-amber-100 dark:bg-amber-500/20 border-amber-400',
                          !isActive && !isCompleted && 'bg-background border-muted-foreground/30',
                        )}>
                          {isCompleted ? <CheckCircle2 className="w-4 h-4 text-white" /> : isActive ? <CircleDot className="w-3 h-3 text-amber-600 dark:text-amber-400" /> : <Circle className="w-3 h-3 text-muted-foreground" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn('text-sm font-medium truncate', isCompleted && 'text-green-600 dark:text-green-400', isActive && 'text-amber-700 dark:text-amber-300')}>{step.title}</p>
                          <p className="text-xs text-muted-foreground">Step {step.id}</p>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-[10px] px-2 py-0.5 shrink-0',
                            isCompleted && 'bg-green-500 text-white border-green-500',
                            isActive && 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-300',
                            step.status === 'retry' && 'bg-red-100 text-red-700 border-red-300',
                          )}
                        >
                          {step.status === 'approved' ? 'Approved' : step.status === 'in_progress' ? 'In Progress' : step.status === 'waiting' ? 'Waiting' : step.status === 'retry' ? 'Retry' : 'Pending'}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            {steps.every((s) => s.status === 'approved') && (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-center">
                  <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="font-semibold text-green-600 dark:text-green-400">All Steps Completed!</p>
                  <p className="text-xs text-muted-foreground mt-1">Ready to start the exam</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <span className="hidden" data-logout={typeof logout} data-nav={typeof navigate} />
    </div>
  );
};

export default Index;
