'use client';

import { useEffect, useState, useRef } from 'react';
import { getAIResponse, getInitialExplanation } from '@/app/actions';
import type { Message } from '@/lib/types';
import ChatPanel from '@/components/chat-panel';
import InfoPanel from '@/components/info-panel';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const hasFetchedInitial = useRef(false);

  useEffect(() => {
    if (!hasFetchedInitial.current) {
      hasFetchedInitial.current = true;
      const fetchInitial = async () => {
        setIsLoading(true);
        const result = await getInitialExplanation();
        if (result.error) {
          toast({
            variant: "destructive",
            title: "Error",
            description: result.error,
          });
          setMessages([
            {
              id: 'init-error',
              role: 'assistant',
              content: "Hello! I'm Genix, your AI insurance assistant.",
              timestamp: new Date(),
            },
          ]);
        } else {
          setMessages([
            {
              id: 'init',
              role: 'assistant',
              content: "Hello! I'm Genix, your AI insurance assistant.",
              timestamp: new Date(),
            },
          ]);
        }
        setIsLoading(false);
      };
      fetchInitial();
    }
  }, [toast]);

  const handleSendMessage = async (query: string) => {
    if (!query.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    const result = await getAIResponse(query, null);

    if (result.error) {
       toast({
        variant: "destructive",
        title: "Error",
        description: result.error,
      });
      const errorMessage: Message = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: "Sorry, I couldn't process your request right now. Please try again later.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } else {
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: result.answer,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background p-4 gap-4 items-center justify-center">
      <main className="flex w-full max-w-[52.92rem] h-[73.5vh] overflow-hidden rounded-2xl border-4 border-white bg-card shadow-2xl shadow-primary/20 transition-all duration-300 hover:scale-[1.01] hover:-translate-y-1">
        <div className="flex flex-1 flex-col lg:flex-row">
          <ChatPanel
            messages={messages}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
          />
          <InfoPanel />
        </div>
      </main>
    </div>
  );
}
