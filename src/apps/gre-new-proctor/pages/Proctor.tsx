import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HowItWorksDialog } from '@/apps/gre-new-proctor/components/HowItWorksDialog';
import { useProctorSession } from '@/apps/gre-new-proctor/hooks/useProctorSession';
import { useWebRTCStream } from '@/apps/gre-new-proctor/hooks/useWebRTCStream';
import { LiveVideoFeed } from '@/apps/gre-new-proctor/components/LiveVideoFeed';
import { Button } from '@/apps/gre-new-proctor/components/ui/button';
import { Input } from '@/apps/gre-new-proctor/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/apps/gre-new-proctor/components/ui/card';
import { Badge } from '@/apps/gre-new-proctor/components/ui/badge';
import { ScrollArea } from '@/apps/gre-new-proctor/components/ui/scroll-area';
import { Separator } from '@/apps/gre-new-proctor/components/ui/separator';
import { toast } from '@/apps/gre-new-proctor/hooks/use-toast';
import { useTheme } from '@/apps/gre-new-proctor/hooks/useTheme';
import { ThemeToggle } from '@/apps/gre-new-proctor/components/ThemeToggle';
import {
  Check,
  RotateCcw,
  Send,
  User,
  Video,
  MessageSquare,
  Image as ImageIcon,
  Bot,
  Clock,
  Wifi,
  WifiOff,
} from 'lucide-react';

const proctorStepMessages: Record<number, string[]> = {
  1: ['Welcome to the proctored session. Please wait while I review your details.', "Before we begin, make sure you're in a quiet, well-lit environment."],
  2: ['Please hold your government-issued ID (Aadhar Card) clearly visible to the camera.', 'Ensure all text on the ID is readable without any glare.'],
  3: ["Now show me the physical items you'll be using during the exam.", 'Hold each item close to the camera so I can verify them.'],
  4: ['Please scan your workspace area for any digital devices.', 'Remove any phones, tablets, or smartwatches from your desk.'],
  5: ['I need to verify your testing environment.', 'Please slowly pan your camera around the room.'],
  6: ['Now do a complete room scan showing all walls.', 'Pan from left to right slowly.'],
  7: ['Please show your entire desk surface.', 'Lift your laptop/keyboard to show underneath if needed.'],
  8: ["Show me where you've placed your mobile phone.", 'It should be out of reach during the exam.'],
  9: ['Please show both ears clearly to confirm no earbuds.', 'Turn your head slowly from left to right.'],
  10: ['Finally, show both arms and wrists.', 'No watches or wrist gear are allowed during the exam.'],
};

const stepNames = ['', 'Welcome', 'ID Verification', 'Physical Items', 'Digital Items', 'Environment Scan', 'Room Scan', 'Desk Check', 'Mobile Check', 'Ear Check', 'Arm Check'];

const Proctor = () => {
  const [searchParams] = useSearchParams();
  const { isDark, toggleTheme } = useTheme();
  const [sessionIdInput, setSessionIdInput] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [selectedStep, setSelectedStep] = useState<number | null>(1);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [proctorStepStatuses, setProctorStepStatuses] = useState<Record<number, 'pending' | 'approved' | 'retry'>>({
    1: 'pending', 2: 'pending', 3: 'pending', 4: 'pending', 5: 'pending',
    6: 'pending', 7: 'pending', 8: 'pending', 9: 'pending', 10: 'pending',
  });

  const {
    session,
    stepData,
    chatMessages,
    isConnected,
    initializeSession,
    connectToChannel,
    sendProctorDecision,
    sendChatMessage,
  } = useProctorSession({ role: 'proctor', sessionId: sessionIdInput });

  const { remoteStream, isStreaming, connectionState, requestStream } = useWebRTCStream({
    role: 'proctor',
    sessionId: sessionIdInput,
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    if (stepData.length > 0) {
      const latest = stepData[stepData.length - 1];
      setSelectedStep(latest.stepNumber);
      if (latest.status === 'waiting_approval') {
        setProctorStepStatuses((prev) => ({ ...prev, [latest.stepNumber]: 'pending' }));
      }
    }
  }, [stepData]);

  useEffect(() => {
    if (isJoined && isConnected) requestStream();
  }, [isJoined, isConnected, requestStream]);

  useEffect(() => {
    const sessionFromUrl = searchParams.get('session');
    if (sessionFromUrl && !isJoined) {
      const formattedId = sessionFromUrl.toUpperCase().trim();
      setSessionIdInput(formattedId);
      initializeSession();
      connectToChannel(formattedId);
      setIsJoined(true);
      toast({ title: 'Connecting...', description: `Auto-joining session ${formattedId}` });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleJoinSession = () => {
    if (!sessionIdInput.trim()) {
      toast({ title: 'Session ID Required', description: 'Please enter a valid session ID', variant: 'destructive' });
      return;
    }
    const formattedId = sessionIdInput.toUpperCase().trim();
    setSessionIdInput(formattedId);
    initializeSession();
    connectToChannel(formattedId);
    setIsJoined(true);
    toast({ title: 'Connecting...', description: `Joining session ${formattedId}` });
  };

  const handleApprove = (stepNumber: number) => {
    sendProctorDecision({ stepNumber, decision: 'approve', message: 'Step approved by proctor' });
    setProctorStepStatuses((prev) => ({ ...prev, [stepNumber]: 'approved' }));
    toast({ title: 'Step Approved', description: `Step ${stepNumber} has been approved` });
  };

  const handleRetry = (stepNumber: number) => {
    sendProctorDecision({ stepNumber, decision: 'retry', message: 'Please retry this step' });
    setProctorStepStatuses((prev) => ({ ...prev, [stepNumber]: 'retry' }));
    toast({ title: 'Retry Requested', description: `Candidate asked to retry step ${stepNumber}` });
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput);
    setChatInput('');
  };

  const handleSendStepMessage = (stepNumber: number) => {
    const msgs = proctorStepMessages[stepNumber];
    if (msgs) {
      msgs.forEach((msg, index) => setTimeout(() => sendChatMessage(msg), index * 500));
      toast({ title: 'Messages Sent', description: `Step ${stepNumber} instructions sent to candidate` });
    }
  };

  if (!isJoined) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Video className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Proctor Dashboard</CardTitle>
            <p className="text-muted-foreground mt-2">Enter the session ID shared by the candidate</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Session ID</label>
              <Input
                placeholder="e.g., ABC-123-XYZ"
                value={sessionIdInput}
                onChange={(e) => setSessionIdInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleJoinSession()}
                className="text-center text-lg tracking-widest font-mono"
              />
            </div>
            <Button onClick={handleJoinSession} className="w-full" size="lg">Join Session</Button>
          </CardContent>
        </Card>
        <div className="fixed top-4 right-4">
          <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border px-4 py-3">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">Proctor Dashboard</h1>
            <Badge variant="outline" className="font-mono">{sessionIdInput}</Badge>
            {isConnected ? (
              <Badge variant="default" className="gap-1"><Wifi className="w-3 h-3" /> Connected</Badge>
            ) : (
              <Badge variant="destructive" className="gap-1"><WifiOff className="w-3 h-3" /> Disconnected</Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4" />
              <span>{session?.candidateName || 'Waiting for candidate...'}</span>
            </div>
            <HowItWorksDialog role="proctor" />
            <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[calc(100vh-7rem)]">
          <Card className="lg:col-span-1 overflow-hidden">
            <CardContent className="p-4 h-full">
              <LiveVideoFeed
                stream={remoteStream}
                isConnected={isStreaming}
                connectionState={connectionState}
                label="Candidate Live Feed"
              />
            </CardContent>
          </Card>

          <Card className="lg:col-span-1 overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="w-5 h-5" /> Verification Steps
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-14rem)]">
                <div className="space-y-1 p-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((stepNum) => {
                    const step = stepData.find((s) => s.stepNumber === stepNum);
                    const status: string = proctorStepStatuses[stepNum] || step?.status || 'pending';
                    return (
                      <button
                        key={stepNum}
                        onClick={() => setSelectedStep(stepNum)}
                        className={`w-full p-3 rounded-lg text-left transition-colors ${
                          selectedStep === stepNum ? 'bg-primary/10 border border-primary' : 'hover:bg-muted'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {status === 'approved' && <Check className="w-4 h-4 text-green-500" />}
                            {status === 'retry' && <RotateCcw className="w-4 h-4 text-destructive" />}
                            {(status === 'pending' || status === 'waiting_approval') && <Clock className="w-4 h-4 text-muted-foreground" />}
                            <span className="font-medium">Step {stepNum}</span>
                          </div>
                          <Badge
                            variant={status === 'approved' ? 'default' : status === 'retry' ? 'destructive' : status === 'waiting_approval' ? 'outline' : 'secondary'}
                            className={status === 'approved' ? 'bg-green-500' : ''}
                          >
                            {status === 'waiting_approval' ? 'Review' : status === 'approved' ? 'Approved' : status === 'retry' ? 'Retry' : 'Pending'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 ml-6">{stepNames[stepNum]}</p>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="lg:col-span-1 overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <ImageIcon className="w-5 h-5" /> Step Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-2">
              <ScrollArea className="h-[calc(100vh-16rem)]">
                {(() => {
                  const stepNum = selectedStep || 1;
                  const stepInfo = stepData.find((s) => s.stepNumber === stepNum);
                  const status: string = proctorStepStatuses[stepNum] || stepInfo?.status || 'pending';
                  return (
                    <div className="space-y-4 p-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">Step {stepNum}: {stepNames[stepNum]}</h3>
                        {stepInfo && (
                          <Badge variant={stepInfo.llmPassed ? 'default' : 'destructive'}>
                            AI: {stepInfo.llmPassed ? 'PASS' : 'FAIL'}
                          </Badge>
                        )}
                      </div>

                      <div className={`p-2 rounded-lg text-center text-sm font-medium ${
                        status === 'approved' ? 'bg-green-500/10 text-green-600 border border-green-500/30' :
                        status === 'retry' ? 'bg-destructive/10 text-destructive border border-destructive/30' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        Status: {status === 'approved' ? 'Approved ✓' : status === 'retry' ? 'Retry Requested' : 'Pending Review'}
                      </div>

                      <Button variant="outline" size="sm" className="w-full gap-2" onClick={() => handleSendStepMessage(stepNum)}>
                        <Send className="w-4 h-4" /> Send Step {stepNum} Instructions
                      </Button>

                      {stepInfo && stepInfo.images.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                            <ImageIcon className="w-4 h-4" /> Captured Images ({stepInfo.images.length})
                          </h4>
                          <div className="grid grid-cols-2 gap-2 max-h-[400px] overflow-y-auto">
                            {stepInfo.images.map((img, idx) => (
                              <img key={idx} src={img} alt={`Capture ${idx + 1}`} className="rounded-lg border border-border w-full aspect-video object-cover" />
                            ))}
                          </div>
                        </div>
                      )}

                      {stepInfo && stepInfo.llmResponse && (
                        <div>
                          <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                            <Bot className="w-4 h-4" /> AI Analysis
                            {stepInfo.status === 'waiting_approval' && (
                              <span className="text-xs bg-amber-500/20 text-amber-600 px-2 py-0.5 rounded-full">NEW</span>
                            )}
                          </h4>
                          <div className="p-3 rounded-lg text-sm whitespace-pre-wrap max-h-60 overflow-y-auto border bg-muted/50 border-border">
                            {stepInfo.llmResponse}
                          </div>
                          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {stepInfo.timestamp ? new Date(stepInfo.timestamp).toLocaleTimeString() : 'Just now'}
                          </p>
                        </div>
                      )}

                      {!stepInfo && status === 'pending' && (
                        <div className="bg-muted/50 p-4 rounded-lg text-center text-muted-foreground">
                          <p>Waiting for candidate to submit this step...</p>
                          <p className="text-xs mt-2">Send instructions first, then approve when ready</p>
                        </div>
                      )}

                      {(status === 'pending' || status === 'waiting_approval') && (
                        <div className="flex gap-2 pt-2 border-t border-border">
                          <Button onClick={() => handleApprove(stepNum)} className="flex-1 gap-2" variant="default">
                            <Check className="w-4 h-4" /> Approve
                          </Button>
                          <Button onClick={() => handleRetry(stepNum)} className="flex-1 gap-2" variant="destructive">
                            <RotateCcw className="w-4 h-4" /> Retry
                          </Button>
                        </div>
                      )}

                      {(status === 'approved' || status === 'retry') && (
                        <div className="flex gap-2 pt-2 border-t border-border">
                          <Button onClick={() => handleApprove(stepNum)} className="flex-1 gap-2" variant={status === 'approved' ? 'secondary' : 'default'} size="sm">
                            <Check className="w-4 h-4" /> {status === 'approved' ? 'Re-Approve' : 'Approve'}
                          </Button>
                          <Button onClick={() => handleRetry(stepNum)} className="flex-1 gap-2" variant={status === 'retry' ? 'secondary' : 'destructive'} size="sm">
                            <RotateCcw className="w-4 h-4" /> {status === 'retry' ? 'Retry Again' : 'Retry'}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="lg:col-span-1 overflow-hidden flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="w-5 h-5" /> Chat with Candidate
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-2 overflow-hidden">
              <ScrollArea className="flex-1 p-2">
                <div className="space-y-3">
                  {chatMessages.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">No messages yet</div>
                  ) : (
                    chatMessages.map((msg) => (
                      <div key={msg.id} className={`flex ${msg.sender === 'proctor' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg ${msg.sender === 'proctor' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                          <p className="text-sm">{msg.content}</p>
                          <p className="text-xs opacity-70 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>
              </ScrollArea>
              <Separator className="my-2" />
              <div className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                />
                <Button onClick={handleSendChat} size="icon"><Send className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Proctor;
