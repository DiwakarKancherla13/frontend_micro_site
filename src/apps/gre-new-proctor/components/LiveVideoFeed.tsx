import { useRef, useEffect } from 'react';
import { Video, VideoOff, Wifi, WifiOff } from 'lucide-react';
import { Badge } from '@/apps/gre-new-proctor/components/ui/badge';

interface LiveVideoFeedProps {
  stream: MediaStream | null;
  isConnected: boolean;
  connectionState: RTCPeerConnectionState;
  label?: string;
}

export function LiveVideoFeed({ stream, connectionState, label = 'Live Feed' }: LiveVideoFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream]);

  const getStatusBadge = () => {
    if (connectionState === 'connected' && stream) return <Badge variant="default" className="gap-1 bg-green-600"><Wifi className="w-3 h-3" />Live</Badge>;
    if (connectionState === 'connecting') return <Badge variant="secondary" className="gap-1"><Wifi className="w-3 h-3 animate-pulse" />Connecting...</Badge>;
    return <Badge variant="outline" className="gap-1"><WifiOff className="w-3 h-3" />Waiting</Badge>;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10"><Video className="w-5 h-5 text-primary" /></div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">{label}</h3>
            <p className="text-xs text-muted-foreground">Candidate's camera</p>
          </div>
        </div>
        {getStatusBadge()}
      </div>
      <div className="flex-1 relative rounded-xl overflow-hidden bg-muted/50 border border-border">
        {stream ? (
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
            <VideoOff className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm font-medium">No video feed</p>
          </div>
        )}
      </div>
    </div>
  );
}
