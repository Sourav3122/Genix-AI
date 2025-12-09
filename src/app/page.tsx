'use client';

import { useEffect, useState, useRef } from 'react';
import { getAIResponse, getInitialExplanation } from '@/app/actions';
import type { Message, InsurancePlan } from '@/lib/types';
import { insurancePlans } from '@/lib/data';
import { Header } from '@/components/header';
import ChatPanel from '@/components/chat-panel';
import InfoPanel from '@/components/info-panel';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<InsurancePlan>(insurancePlans[0]);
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
          // Add a fallback message
          setMessages([
            {
              id: 'init-error',
              role: 'assistant',
              content: "Hello! I'm here to help you with your insurance questions. How can I assist you today?",
              timestamp: new Date(),
            },
          ]);
        } else {
          setMessages([
            {
              id: 'init',
              role: 'assistant',
              content: result.explanation,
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

    const result = await getAIResponse(query, selectedPlan);

    if (result.error) {
       toast({
        variant: "destructive",
        title: "Error",
        description: result.error,
      });
      // Add a fallback error message to the chat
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
    <div className="flex h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col lg:flex-row">
          <ChatPanel
            messages={messages}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
          />
          <InfoPanel
            plans={insurancePlans}
            selectedPlan={selectedPlan}
            onSelectPlan={setSelectedPlan}
          />
        </div>
      </main>
    </div>
  );
}
