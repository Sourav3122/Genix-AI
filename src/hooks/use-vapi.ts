
import Vapi from '@vapi-ai/web';
import { useState, useEffect, useMemo, useCallback } from 'react';

const VAPI_ASSISTANT_ID = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
const VAPI_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;

export const useVapi = () => {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  
  const vapi = useMemo(() => {
    if (!VAPI_PUBLIC_KEY) return null;
    return new Vapi(VAPI_PUBLIC_KEY);
  }, []);

  useEffect(() => {
    if (!vapi) return;

    const onCallStart = () => setIsCallActive(true);
    const onCallEnd = () => {
      setIsCallActive(false);
      setIsAssistantSpeaking(false);
    }
    const onSpeechStart = () => setIsAssistantSpeaking(true);
    const onSpeechEnd = () => setIsAssistantSpeaking(false);

    vapi.on('call-start', onCallStart);
    vapi.on('call-end', onCallEnd);
    vapi.on('speech-start', onSpeechStart);
    vapi.on('speech-end', onSpeechEnd);

    return () => {
      vapi.off('call-start', onCallStart);
      vapi.off('call-end', onCallEnd);
      vapi.off('speech-start', onSpeechStart);
      vapi.off('speech-end', onSpeechEnd);
    };
  }, [vapi]);

  const start = () => {
    if (!vapi) {
        console.error('Vapi not configured.');
        return;
    }
    if (!isCallActive && VAPI_ASSISTANT_ID) {
      vapi.start(VAPI_ASSISTANT_ID);
    }
  };

  const stop = () => {
    if (!vapi) {
        console.error('Vapi not configured.');
        return;
    }
    if (isCallActive) {
      vapi.stop();
    }
  };
  
  if (!VAPI_ASSISTANT_ID || !VAPI_PUBLIC_KEY) {
    console.error('Vapi environment variables not set');
    return {
      isCallActive: false,
      isAssistantSpeaking: false,
      start: () => console.error('Vapi not configured.'),
      stop: () => console.error('Vapi not configured.'),
    };
  }

  return { isCallActive, isAssistantSpeaking, start, stop };
};
