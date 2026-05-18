import { useState, useRef, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import { Camera, Video, AlertCircle, CheckCircle, XCircle, VideoOff } from 'lucide-react';
import { Detection } from '@/apps/gre-new-proctor/types/proctor';
import { cn } from '@/apps/gre-new-proctor/lib/utils';
import { Button } from '@/apps/gre-new-proctor/components/ui/button';

interface CameraFeedProps { detections: Detection[]; }

export interface CameraFeedHandle {
  captureFrame: () => string | null;
  isCameraEnabled: () => boolean;
  captureVideoFrames: (durationMs: number, frameCount: number, onProgress?: (progress: number) => void) => Promise<string[]>;
  getStream: () => MediaStream | null;
}

export const CameraFeed = forwardRef<CameraFeedHandle, CameraFeedProps>(({ detections }, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [hasCamera, setHasCamera] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingProgress, setRecordingProgress] = useState(0);

  const captureCurrentFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !hasCamera || !cameraEnabled) return null;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.8);
  }, [hasCamera, cameraEnabled]);

  const captureVideoFrames = useCallback(async (durationMs: number, frameCount: number, onProgress?: (progress: number) => void): Promise<string[]> => {
    if (!hasCamera || !cameraEnabled) return [];
    setIsRecording(true);
    setRecordingProgress(0);
    const frames: string[] = [];
    const intervalMs = durationMs / frameCount;
    return new Promise((resolve) => {
      let capturedCount = 0;
      const captureInterval = setInterval(() => {
        const frame = captureCurrentFrame();
        if (frame) frames.push(frame);
        capturedCount++;
        const progress = (capturedCount / frameCount) * 100;
        setRecordingProgress(progress);
        onProgress?.(progress);
        if (capturedCount >= frameCount) {
          clearInterval(captureInterval);
          setIsRecording(false);
          setRecordingProgress(0);
          resolve(frames);
        }
      }, intervalMs);
    });
  }, [hasCamera, cameraEnabled, captureCurrentFrame]);

  useImperativeHandle(ref, () => ({
    captureFrame: captureCurrentFrame,
    isCameraEnabled: () => cameraEnabled && hasCamera,
    captureVideoFrames,
    getStream: () => streamRef.current,
  }));

  const setupCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }, audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setHasCamera(true);
        setCameraError(null);
      }
    } catch {
      setCameraError('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setHasCamera(false);
  };

  useEffect(() => {
    if (cameraEnabled) setupCamera(); else stopCamera();
    return () => { stopCamera(); };
  }, [cameraEnabled]);

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10"><Camera className="w-5 h-5 text-primary" /></div>
          <h2 className="font-semibold text-foreground">Live Camera Monitor</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setCameraEnabled(p => !p)}
            className={cn("gap-1.5 text-xs", !cameraEnabled && "border-destructive text-destructive hover:bg-destructive/10")}>
            {cameraEnabled ? <><Video className="w-4 h-4" />On</> : <><VideoOff className="w-4 h-4" />Off</>}
          </Button>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden bg-muted border border-border aspect-[4/3] max-h-[280px]">
        {!cameraEnabled ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 bg-muted">
            <VideoOff className="w-10 h-10 text-muted-foreground" />
            <p className="text-sm text-center text-muted-foreground">Camera is turned off</p>
          </div>
        ) : cameraError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
            <AlertCircle className="w-10 h-10 text-destructive" />
            <p className="text-sm text-center text-muted-foreground">{cameraError}</p>
          </div>
        ) : (
          <>
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            <canvas ref={canvasRef} className="hidden" />
            {isRecording && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
                <div className="bg-card rounded-xl p-4 flex flex-col items-center gap-3 shadow-lg">
                  <span className="text-sm font-bold text-foreground">{Math.round(recordingProgress)}%</span>
                  <span className="text-xs font-medium text-foreground">Recording...</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Current Detections</h3>
        <div className="grid grid-cols-2 gap-2">
          {detections.map((d) => (
            <div key={d.item} className={cn("flex items-center justify-between p-3 rounded-lg border",
              d.status === 'clear' ? "bg-card border-border" : "bg-destructive/10 border-destructive/30")}>
              <span className="text-sm font-medium text-foreground">{d.item}</span>
              {d.status === 'clear'
                ? <div className="flex items-center gap-1 text-success"><CheckCircle className="w-4 h-4" /><span className="text-xs">Clear</span></div>
                : <div className="flex items-center gap-1 text-destructive"><XCircle className="w-4 h-4" /><span className="text-xs">Detected</span></div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

CameraFeed.displayName = 'CameraFeed';
