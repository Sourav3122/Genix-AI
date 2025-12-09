
import Vapi from '@vapi-ai/web';
import { useState, useEffect, useMemo, useCallback } from 'react';

const VAPI_ASSISTANT_ID = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
const VAPI_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;

export const useVapi = () => {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  
  if (!VAPI_ASSISTANT_ID || !VAPI_PUBLIC_KEY) {
    console.error('Vapi environment variables not set');
    // Return dummy functions if keys are not set
    return {
      isCallActive: false,
      isAssistantSpeaking: false,
      isMuted: false,
      start: () => console.error('Vapi not configured.'),
      stop: () => console.error('Vapi not configured.'),
      toggleMute: () => console.error('Vapi not configured.'),
    };
  }

  const vapi = useMemo(() => new Vapi(VAPI_PUBLIC_KEY), []);

  useEffect(() => {
    const onCallStart = () => {
      setIsCallActive(true);
      setIsMuted(vapi.isMuted());
    };
    const onCallEnd = () => {
      setIsCallActive(false);
      setIsAssistantSpeaking(false);
      setIsMuted(false);
    }
    const onSpeechStart = () => setIsAssistantSpeaking(true);
    const onSpeechEnd = () => setIsAssistantSpeaking(false);
    const onMute = () => setIsMuted(true);
    const onUnmute = () => setIsMuted(false);


    vapi.on('call-start', onCallStart);
    vapi.on('call-end', onCallEnd);
    vapi.on('speech-start', onSpeechStart);
    vapi.on('speech-end', onSpeechEnd);
    vapi.on('mute', onMute);
    vapi.on('unmute', onUnmute);

    return () => {
      vapi.off('call-start', onCallStart);
      vapi.off('call-end', onCallEnd);
      vapi.off('speech-start', onSpeechStart);
      vapi.off('speech-end', onSpeechEnd);
      vapi.off('mute', onMute);
      vapi.off('unmute', onUnmute);
    };
  }, [vapi]);

  const start = () => {
    if (!isCallActive) {
      vapi.start(VAPI_ASSISTANT_ID!);
    }
  };

  const stop = () => {
    if (isCallActive) {
      vapi.stop();
    }
  };

  const toggleMute = useCallback(() => {
    if(isCallActive) {
        vapi.setMuted(!vapi.isMuted());
    }
  }, [vapi, isCallActive]);

  return { isCallActive, isAssistantSpeaking, isMuted, start, stop, toggleMute };
};
