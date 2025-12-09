'use client';

import { useState, useRef } from 'react';
import { getAIResponse } from '@/app/actions';
import type { Message, Quote } from '@/lib/types';
import ChatPanel from '@/components/chat-panel';
import InfoPanel from '@/components/info-panel';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'assistant',
      content: "Hello! I'm Genix, your health insurance assistant - how can i help you?",
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSendMessage = async (query: string) => {
    if (!query.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date(),
    };
    
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    const result = await getAIResponse(query, null, newMessages);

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
        quotes: result.quotes as Quote[] | undefined,
      };
      setMessages((prev) => [...prev, aiMessage]);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background p-4 gap-4 items-center justify-center">
      <main className="flex w-full max-w-[52.92rem] h-[73.5vh] overflow-hidden rounded-2xl border-4 border-white bg-card shadow-2xl shadow-black/10">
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
