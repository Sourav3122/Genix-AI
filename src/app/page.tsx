'use client';

import { useState, useEffect } from 'react';
import { getAIResponse } from '@/app/actions';
import type { Message, Quote, UserData } from '@/lib/types';
import ChatPanel from '@/components/chat-panel';
import InfoPanel from '@/components/info-panel';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useVapi } from '@/hooks/use-vapi';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { PhoneOff, LoaderCircle } from 'lucide-react';
import { useLanguage } from '@/context/language-context';


export default function Home() {
  const { t, language } = useLanguage();

  const questions = [
    { key: 'name', validation: 'name' },
    { key: 'age', validation: 'age' },
    { key: 'phone', validation: 'phone' },
    { key: 'email', validation: 'email' },
    { key: 'zip', validation: 'zip' },
    { key: 'income', validation: 'income' },
    { key: 'planType', validation: 'planType' },
    { key: 'healthIssues' },
  ];

  const getQuestion = (key: string) => t(`questions.${key}` as any);

  // Basic profanity filter
  const profanity = ['darn', 'heck', 'crap'];

  const validateInput = (key: string, value: string): string | null => {
    const containsProfanity = profanity.some(word => value.toLowerCase().includes(word));
    if (containsProfanity) {
      return t('validation.profanity');
    }

    switch (key) {
      case 'name':
        if (!/^[a-zA-Z\s'-]+$/.test(value)) {
          return t('validation.name');
        }
        break;
      case 'age':
        const ageNum = parseInt(value, 10);
        if (isNaN(ageNum) || !/^\d+$/.test(value)) {
          return t('validation.age.number');
        }
        if (ageNum < 18 || ageNum > 75) {
          return t('validation.age.range');
        }
        break;
      case 'phone':
        if (!/^\d{10}$/.test(value)) {
          return t('validation.phone');
        }
        break;
      case 'email':
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || !value.includes('.com')) {
            return t('validation.email');
        }
        break;
      case 'zip':
          if (!/^\d{1,8}$/.test(value)) {
              return t('validation.zip');
          }
          break;
      case 'income':
        const income = parseFloat(value.replace(/[^0-9.-]+/g,""));
        if (isNaN(income) || income <= 0) {
          return t('validation.income');
        }
        break;
      case 'planType':
          const plan = value.toLowerCase();
          const individual = t('planTypes.individual').toLowerCase();
          const family = t('planTypes.family').toLowerCase();
          if (plan !== individual && plan !== family) {
              return t('validation.planType', { individual, family });
          }
          break;
      default:
        break;
    }
    return null;
  };

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'assistant',
      content: `${t('initialMessage.greeting')}\n${getQuestion('name')}`,
      timestamp: new Date(),
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userData, setUserData] = useState<Partial<UserData>>({});
  const [quotesGenerated, setQuotesGenerated] = useState(false);
  const { toast } = useToast();
  const assistantAvatar = PlaceHolderImages.find(img => img.id === 'assistant-avatar');
  const { isCallActive, start, stop, isAssistantSpeaking, isConnecting } = useVapi();

  const isVideoLogo = assistantAvatar?.imageUrl.endsWith('.mp4');

  useEffect(() => {
    setMessages([{
        id: 'init',
        role: 'assistant',
        content: `${t('initialMessage.greeting')}\n${getQuestion(questions[currentQuestionIndex].key)}`,
        timestamp: new Date(),
    }]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, t]);

  const addMessage = (role: 'user' | 'assistant', content: string, quotes?: Quote[]) => {
    const newMessage: Message = {
      id: `${role}-${Date.now()}-${Math.random()}`,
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

    if (quotesGenerated) {
      if (query.toLowerCase().includes('yes')) {
        addMessage('assistant', t('sessionEnd.confirm'));
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      } else {
        addMessage('assistant', t('sessionEnd.deny'));
         setTimeout(() => {
          window.location.reload();
        }, 3000);
      }
      setQuotesGenerated(false);
      return;
    }

    const currentQuestion = questions[currentQuestionIndex];
    const validationError = currentQuestion.validation
      ? validateInput(currentQuestion.key, query)
      : null;

    if (validationError) {
      addMessage('assistant', validationError);
      return;
    }

    const updatedUserData = { ...userData, [currentQuestion.key]: query };
    setUserData(updatedUserData);

    const nextQuestionIndex = currentQuestionIndex + 1;

    if (nextQuestionIndex < questions.length) {
      setCurrentQuestionIndex(nextQuestionIndex);
      addMessage('assistant', getQuestion(questions[nextQuestionIndex].key));
    } else {
      setIsLoading(true);
      const result = await getAIResponse(updatedUserData as UserData, language);
      setIsLoading(false);

      if (result.error) {
          toast({
          variant: "destructive",
          title: t('error.title'),
          description: result.error,
          });
          addMessage('assistant', t('error.generic'));
      } else {
          addMessage('assistant', result.answer, result.quotes as Quote[] | undefined);
          addMessage('assistant', t('sendQuotesPrompt', { email: updatedUserData.email }));
          setQuotesGenerated(true);
      }
    }
  };

  const handleVoiceModeToggle = () => {
    if (isConnecting) return;
    if (isCallActive) {
      stop();
    } else {
      start();
    }
  }

  const showVoiceMode = isCallActive;

  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <div className="flex flex-1 flex-col items-center justify-center p-2 sm:p-4 gap-4 min-h-0">
        <main className="flex h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-4 border-white bg-card shadow-2xl shadow-black/10">
          {showVoiceMode ? (
            <div
              className="flex flex-1 flex-col items-center justify-center relative p-4"
              style={{ backgroundColor: 'hsl(45 30% 92%)' }}
            >
              <div className="flex flex-col items-center gap-8">
                <Avatar className={cn(
                  "h-48 w-48 sm:h-64 sm:w-64 lg:h-72 lg:w-72 border-8 border-white shadow-lg transition-colors duration-300",
                  isAssistantSpeaking && "border-green-500"
                )}>
                  {isVideoLogo && assistantAvatar ? (
                    <video
                      src={assistantAvatar.imageUrl}
                      className="aspect-square h-full w-full object-cover"
                      autoPlay
                      loop
                      muted
                      playsInline
                      // @ts-ignore
                      webkit-playsinline="true"
                    />
                  ) : assistantAvatar && (
                    <AvatarImage src={assistantAvatar.imageUrl} data-ai-hint={assistantAvatar.imageHint} />
                  )}
                  <AvatarFallback>G</AvatarFallback>
                </Avatar>
                <div className="flex items-center gap-4">
                    <Button onClick={stop} variant="destructive" className="rounded-lg">
                        <PhoneOff className="h-5 w-5 mr-2" />
                        {t('disconnect')}
                    </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col lg:flex-row min-h-0">
              <ChatPanel
                messages={messages}
                isLoading={isLoading}
                onSendMessage={handleSendMessage}
                onVoiceModeClick={handleVoiceModeToggle}
                isConnecting={isConnecting}
                isVoiceMode={isCallActive}
              />
              <InfoPanel />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
