import { useState, useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/apps/gre-new-proctor/integrations/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

interface UseWebRTCStreamOptions {
  role: 'candidate' | 'proctor';
  sessionId: string;
}

interface SignalingPayload {
  type: 'offer' | 'answer' | 'ice-candidate';
  data: RTCSessionDescriptionInit | RTCIceCandidateInit;
  from: 'candidate' | 'proctor';
}

export function useWebRTCStream({ role, sessionId }: UseWebRTCStreamOptions) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [connectionState, setConnectionState] = useState<RTCPeerConnectionState>('new');

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const iceCandidatesQueue = useRef<RTCIceCandidateInit[]>([]);

  const config: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ],
  };

  const sendSignalingMessage = useCallback((payload: SignalingPayload) => {
    if (!channelRef.current) return;
    channelRef.current.send({ type: 'broadcast', event: 'webrtc_signaling', payload });
  }, []);

  const createPeerConnection = useCallback(() => {
    if (peerConnectionRef.current) peerConnectionRef.current.close();
    const pc = new RTCPeerConnection(config);
    peerConnectionRef.current = pc;

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendSignalingMessage({ type: 'ice-candidate', data: event.candidate.toJSON(), from: role });
      }
    };

    pc.onconnectionstatechange = () => {
      setConnectionState(pc.connectionState);
      if (pc.connectionState === 'connected') setIsStreaming(true);
      else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') setIsStreaming(false);
    };

    pc.ontrack = (event) => {
      const stream = event.streams[0];
      if (stream) setRemoteStream(stream);
    };

    return pc;
  }, [role, sendSignalingMessage]);

  const initializeSignaling = useCallback((channelId: string) => {
    if (channelRef.current) channelRef.current.unsubscribe();
    const channelName = `webrtc-stream:${channelId}`;
    const channel = supabase.channel(channelName, { config: { broadcast: { self: false } } });

    channel.on('broadcast', { event: 'webrtc_signaling' }, async ({ payload }) => {
      const signalingPayload = payload as SignalingPayload;
      if (signalingPayload.from === role) return;

      const pc = peerConnectionRef.current;
      if (!pc) createPeerConnection();
      const peerConnection = peerConnectionRef.current!;

      try {
        if (signalingPayload.type === 'offer') {
          await peerConnection.setRemoteDescription(
            new RTCSessionDescription(signalingPayload.data as RTCSessionDescriptionInit)
          );
          while (iceCandidatesQueue.current.length > 0) {
            const candidate = iceCandidatesQueue.current.shift()!;
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          }
          const answer = await peerConnection.createAnswer();
          await peerConnection.setLocalDescription(answer);
          sendSignalingMessage({ type: 'answer', data: answer, from: role });
        } else if (signalingPayload.type === 'answer') {
          await peerConnection.setRemoteDescription(
            new RTCSessionDescription(signalingPayload.data as RTCSessionDescriptionInit)
          );
          while (iceCandidatesQueue.current.length > 0) {
            const candidate = iceCandidatesQueue.current.shift()!;
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          }
        } else if (signalingPayload.type === 'ice-candidate') {
          if (peerConnection.remoteDescription) {
            await peerConnection.addIceCandidate(new RTCIceCandidate(signalingPayload.data as RTCIceCandidateInit));
          } else {
            iceCandidatesQueue.current.push(signalingPayload.data as RTCIceCandidateInit);
          }
        }
      } catch (error) {
        console.error(`[${role}] Signaling error:`, error);
      }
    });

    channel.subscribe();
    channelRef.current = channel;
  }, [role, createPeerConnection, sendSignalingMessage]);

  const startStreaming = useCallback(async (stream: MediaStream) => {
    if (role !== 'candidate') return;
    setLocalStream(stream);
    const pc = createPeerConnection();
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    sendSignalingMessage({ type: 'offer', data: offer, from: role });
  }, [role, createPeerConnection, sendSignalingMessage]);

  const requestStream = useCallback(() => {
    if (role !== 'proctor') return;
    createPeerConnection();
  }, [role, createPeerConnection]);

  const stopStreaming = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    setRemoteStream(null);
    setIsStreaming(false);
    setConnectionState('new');
  }, [localStream]);

  useEffect(() => {
    return () => {
      stopStreaming();
      if (channelRef.current) channelRef.current.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (sessionId) initializeSignaling(sessionId);
  }, [sessionId, initializeSignaling]);

  return { localStream, remoteStream, isStreaming, connectionState, startStreaming, requestStream, stopStreaming };
}
