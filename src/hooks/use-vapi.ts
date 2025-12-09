import Vapi from '@vapi-ai/web';
import { useState, useEffect, useMemo } from 'react';

const VAPI_ASSISTANT_ID = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
const VAPI_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;

export const useVapi = () => {
  const [isCallActive, setIsCallActive] = useState(false);
  
  if (!VAPI_ASSISTANT_ID || !VAPI_PUBLIC_KEY) {
    console.error('Vapi environment variables not set');
    // Return dummy functions if keys are not set
    return {
      isCallActive: false,
      start: () => console.error('Vapi not configured.'),
      stop: () => console.error('Vapi not configured.'),
    };
  }

  const vapi = useMemo(() => new Vapi(VAPI_PUBLIC_KEY), []);

  useEffect(() => {
    const onCallStart = () => setIsCallActive(true);
    const onCallEnd = () => setIsCallActive(false);

    vapi.on('call-start', onCallStart);
    vapi.on('call-end', onCallEnd);

    return () => {
      vapi.off('call-start', onCallStart);
      vapi.off('call-end', onCallEnd);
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

  return { isCallActive, start, stop };
};
