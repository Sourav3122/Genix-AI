'use client';

import { useState, useRef } from 'react';
import { getAIResponse } from '@/app/actions';
import type { Message, Quote, UserData } from '@/lib/types';
import ChatPanel from '@/components/chat-panel';
import InfoPanel from '@/components/info-panel';
import { useToast } from '@/hooks/use-toast';

type ConversationStep = 'greeting' | 'name' | 'age' | 'phone' | 'email' | 'zip' | 'income' | 'planType' | 'healthIssues' | 'done';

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
  const [conversationStep, setConversationStep] = useState<ConversationStep>('greeting');
  const [userData, setUserData] = useState<Partial<UserData>>({});
  const { toast } = useToast();

  const addMessage = (role: 'user' | 'assistant', content: string, quotes?: Quote[]) => {
    const newMessage: Message = {
      id: `${role}-${Date.now()}`,
      role: role,
      content: content,
      timestamp: new Date(),
      quotes,
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  };

  const handleSendMessage = async (query: string) => {
    if (!query.trim()) return;
    
    addMessage('user', query);
    setIsLoading(true);

    let nextStep: ConversationStep = conversationStep;
    const updatedUserData = { ...userData };

    if (conversationStep === 'greeting') {
      nextStep = 'name';
      setTimeout(() => {
        addMessage('assistant', 'Great! To get started, could you please tell me your name?');
        setIsLoading(false);
      }, 500);
    } else if (conversationStep === 'name') {
      updatedUserData.name = query;
      nextStep = 'age';
      setTimeout(() => {
        addMessage('assistant', `Thanks, ${query}. What is your age?`);
        setIsLoading(false);
      }, 500);
    } else if (conversationStep === 'age') {
      updatedUserData.age = query;
      nextStep = 'phone';
      setTimeout(() => {
        addMessage('assistant', 'Got it. What is your phone number?');
        setIsLoading(false);
      }, 500);
    } else if (conversationStep === 'phone') {
      updatedUserData.phone = query;
      nextStep = 'email';
       setTimeout(() => {
        addMessage('assistant', 'And your email address?');
        setIsLoading(false);
      }, 500);
    } else if (conversationStep === 'email') {
        updatedUserData.email = query;
        nextStep = 'zip';
         setTimeout(() => {
          addMessage('assistant', 'Perfect. What is your zip code?');
          setIsLoading(false);
        }, 500);
    } else if (conversationStep === 'zip') {
      updatedUserData.zip = query;
      nextStep = 'income';
       setTimeout(() => {
        addMessage('assistant', 'And finally, what is your approximate annual income?');
        setIsLoading(false);
      }, 500);
    } else if (conversationStep === 'income') {
        updatedUserData.income = query;
        nextStep = 'planType';
        setTimeout(() => {
            addMessage('assistant', 'Thank you. Are you looking for an individual plan or a family plan?');
            setIsLoading(false);
        }, 500);
    } else if (conversationStep === 'planType') {
        updatedUserData.planType = query;
        nextStep = 'healthIssues';
        setTimeout(() => {
            addMessage('assistant', 'Do you have any pre-existing health issues you\'d like me to consider? (e.g., diabetes, asthma, etc.)');
            setIsLoading(false);
        }, 500);
    } else if (conversationStep === 'healthIssues') {
      updatedUserData.healthIssues = query;
      nextStep = 'done';
      
      const finalUserData = updatedUserData as UserData;
      const result = await getAIResponse(query, finalUserData, messages);

      if (result.error) {
         toast({
          variant: "destructive",
          title: "Error",
          description: result.error,
        });
        addMessage('assistant', "Sorry, I couldn't process your request right now. Please try again later.");
      } else {
        addMessage('assistant', result.answer, result.quotes as Quote[] | undefined);
      }
      setIsLoading(false);
    } else if (conversationStep === 'done') {
        const finalUserData = updatedUserData as UserData;
        const result = await getAIResponse(query, finalUserData, messages);

        if (result.error) {
            toast({
            variant: "destructive",
            title: "Error",
            description: result.error,
            });
            addMessage('assistant', "Sorry, I couldn't process your request right now. Please try again later.");
        } else {
            addMessage('assistant', result.answer, result.quotes as Quote[] | undefined);
        }
        setIsLoading(false);
    }

    setUserData(updatedUserData);
    setConversationStep(nextStep);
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
