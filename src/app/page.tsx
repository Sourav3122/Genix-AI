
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
import { PhoneOff, Mic, MicOff } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

const questions = [
  { key: 'name', question: 'To get started, could you please provide your name?', validation: 'name' },
  { key: 'age', question: 'Great! What is your age?', validation: 'age' },
  { key: 'phone', question: 'Thanks. Please enter your phone number?', validation: 'phone' },
  { key: 'email', question: 'And your email address?', validation: 'email' },
  { key: 'zip', question: 'What is your zip code?', validation: 'zip' },
  { key: 'income', question: 'Thank you! What is your approximate annual income?', validation: 'income' },
  { key: 'planType', question: 'Would you like an individual plan or a family plan?', validation: 'planType' },
  { key: 'healthIssues', question: 'Finally, do you have any pre-existing health issues? If so, please specify. If not, just say no.' },
];

// Basic profanity filter
const profanity = ['darn', 'heck', 'crap']; // Add more words as needed

const validateInput = (key: string, value: string): string | null => {
  const containsProfanity = profanity.some(word => value.toLowerCase().includes(word));
  if (containsProfanity) {
    return 'Please refrain from using inappropriate language.';
  }

  switch (key) {
    case 'name':
      if (!/^[a-zA-Z\s'-]+$/.test(value)) {
        return 'Please enter a valid name using only letters, spaces, hyphens, and apostrophes.';
      }
      break;
    case 'age':
      const ageNum = parseInt(value, 10);
      if (isNaN(ageNum) || !/^\d+$/.test(value)) {
        return 'Please enter a valid age using only numbers.';
      }
      if (ageNum < 18 || ageNum > 75) {
        return 'Please enter a valid age between 18 and 75.';
      }
      break;
    case 'phone':
      if (!/^\d{10}$/.test(value)) {
        return 'Please enter your 10-digit phone number.';
      }
      break;
    case 'email':
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || !value.includes('.com')) {
          return 'Please enter a valid email address (e.g., example@domain.com).';
      }
      break;
    case 'zip':
        if (!/^\d{1,8}$/.test(value)) {
            return 'Please enter a valid zip code (up to 8 digits).';
        }
        break;
    case 'income':
      const income = parseFloat(value.replace(/[^0-9.-]+/g,""));
      if (isNaN(income) || income <= 0) {
        return 'Please enter a valid income as a positive number.';
      }
      break;
    case 'planType':
        const plan = value.toLowerCase();
        if (plan !== 'individual' && plan !== 'family') {
            return 'Please specify either "individual" or "family".';
        }
        break;
    default:
      break;
  }
  return null;
};


export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'assistant',
      content: "Hello! I'm Genix, your health insurance assistant.\nTo get started, could you please provide your name?",
      timestamp: new Date(),
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userData, setUserData] = useState<Partial<UserData>>({});
  const [quotesGenerated, setQuotesGenerated] = useState(false);
  const { toast } = useToast();
  const assistantAvatar = PlaceHolderImages.find(img => img.id === 'assistant-avatar');
  const { isCallActive, start, stop, isAssistantSpeaking, isMuted, toggleMute } = useVapi();
  const [isEnteringVoiceMode, setIsEnteringVoiceMode] = useState(false);

  useEffect(() => {
    if (isCallActive) {
      setIsEnteringVoiceMode(true);
    } else {
      setIsEnteringVoiceMode(false);
    }
  }, [isCallActive]);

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
        addMessage('assistant', "Great! I've sent the quotes to your email. The session has now ended.");
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      } else {
        addMessage('assistant', "No problem. The session has now ended.");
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
      addMessage('assistant', questions[nextQuestionIndex].question);
    } else {
      setIsLoading(true);
      const result = await getAIResponse(updatedUserData as UserData);
      setIsLoading(false);

      if (result.error) {
          toast({
          variant: "destructive",
          title: "Error",
          description: result.error,
          });
          addMessage('assistant', "Sorry, I couldn't process your request right now. Please try again later.");
      } else {
          addMessage('assistant', result.answer, result.quotes as Quote[] | undefined);
          addMessage('assistant', `Would you like me to send these quotes to your email at ${updatedUserData.email}?`);
          setQuotesGenerated(true);
      }
    }
  };

  const handleVoiceModeToggle = () => {
    if (isCallActive) {
      stop();
      setIsEnteringVoiceMode(false);
    } else {
      start();
      setIsEnteringVoiceMode(true);
    }
  }

  const showVoiceMode = isEnteringVoiceMode || isCallActive;

  return (
    <div className="flex h-screen w-full flex-col bg-background p-4 gap-4 items-center justify-center">
      <main className="flex w-full max-w-[52.92rem] h-[83.5vh] overflow-hidden rounded-2xl border-4 border-white bg-card shadow-2xl shadow-black/10">
        {showVoiceMode ? (
          <div
            className="flex flex-1 flex-col items-center justify-start relative pt-20"
            style={{ backgroundColor: 'hsl(45 30% 92%)' }}
          >
            <div className="flex flex-col items-center gap-8">
              <Avatar className={cn(
                "h-72 w-72 border-8 border-white shadow-lg transition-colors duration-300",
                isAssistantSpeaking && "border-green-500"
              )}>
                {assistantAvatar && <AvatarImage src={assistantAvatar.imageUrl} data-ai-hint={assistantAvatar.imageHint} />}
                <AvatarFallback>G</AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <MicOff className={cn("h-6 w-6", isMuted ? "text-destructive" : "text-muted-foreground")} />
                    <Switch
                      checked={!isMuted}
                      onCheckedChange={toggleMute}
                      className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-background"
                      aria-label="Toggle Mute"
                    />
                    <Mic className={cn("h-6 w-6", !isMuted ? "text-green-500" : "text-muted-foreground")} />
                  </div>
                  <Button onClick={stop} variant="destructive" size="icon" className="h-14 w-14 rounded-full">
                      <PhoneOff className="h-7 w-7" />
                  </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col lg:flex-row">
            <ChatPanel
              messages={messages}
              isLoading={isLoading}
              onSendMessage={handleSendMessage}
              onVoiceModeClick={handleVoiceModeToggle}
              isVoiceMode={showVoiceMode}
            />
            <InfoPanel />
          </div>
        )}
      </main>
    </div>
  );
}
