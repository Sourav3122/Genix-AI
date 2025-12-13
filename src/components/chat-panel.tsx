'use client';

import { useEffect, useRef } from 'react';
import type { Message } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { SendHorizonal, LoaderCircle, AudioLines, Globe, MicOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import InsuranceQuote from './insurance-quote';
import { useLanguage } from '@/context/language-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ChatPanelProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (query: string) => void;
  onVoiceModeClick: () => void;
  isConnecting: boolean;
  isVoiceMode: boolean;
}

export default function ChatPanel({ messages, isLoading, onSendMessage, onVoiceModeClick, isConnecting, isVoiceMode }: ChatPanelProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const userAvatar = PlaceHolderImages.find(img => img.id === 'user-avatar');
  const assistantAvatar = PlaceHolderImages.find(img => img.id === 'assistant-avatar');
  const { t, setLanguage } = useLanguage();

  const isVideoLogo = assistantAvatar?.imageUrl.endsWith('.mp4');

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'ht', name: 'Kreyòl Ayisyen' },
    { code: 'fr', name: 'Français' },
    { code: 'hi', name: 'हिन्दी' },
  ];

  useEffect(() => {
    const viewport = scrollAreaRef.current?.querySelector('div[data-radix-scroll-area-viewport]');
    if (viewport) {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (!isLoading && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isLoading]);

  const handleSend = () => {
    if (inputRef.current?.value) {
      onSendMessage(inputRef.current.value);
      inputRef.current.value = '';
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-1 flex-col lg:w-2/3 min-h-0">
       <header className="bg-card shrink-0">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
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
              <AvatarFallback>GNX</AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-lg text-foreground truncate">
                Genix
              </h1>
              <div className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0">
                <Globe className="h-5 w-5 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {languages.map((lang) => (
                <DropdownMenuItem key={lang.code} onSelect={() => setLanguage(lang.code)}>
                  {lang.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <ScrollArea className="flex-1 min-h-0" ref={scrollAreaRef}>
        <div className="space-y-6 p-4 sm:p-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex items-start gap-3 animate-in fade-in-0 slide-in-from-bottom-4 duration-500',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.role === 'assistant' && (
                 <Avatar className="h-8 w-8 shrink-0 border">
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
                    <AvatarFallback>GNX</AvatarFallback>
                 </Avatar>
              )}
              <div
                className={cn(
                  'max-w-[85%] sm:max-w-md rounded-xl p-3 shadow-sm',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-none'
                    : 'bg-secondary text-secondary-foreground rounded-bl-none'
                )}
              >
                <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                {message.quotes && message.quotes.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {message.quotes.map((quote, index) => (
                      <InsuranceQuote key={index} quote={quote} />
                    ))}
                  </div>
                )}
              </div>
              {message.role === 'user' && (
                 <Avatar className="h-8 w-8 shrink-0 border">
                    {userAvatar && <AvatarImage src={userAvatar.imageUrl} data-ai-hint={userAvatar.imageHint} />}
                    <AvatarFallback>{t('you')}</AvatarFallback>
                 </Avatar>
              )}
            </div>
          ))}
          {isLoading && messages.length > 0 && (
            <div className="flex items-start gap-3">
              <Avatar className="h-8 w-8 shrink-0 border">
                  {assistantAvatar && <AvatarImage src={assistantAvatar.imageUrl} data-ai-hint={assistantAvatar.imageHint} />}
                  <AvatarFallback>GNX</AvatarFallback>
              </Avatar>
              <div className="flex items-center space-x-2 rounded-xl bg-card p-3 shadow-sm">
                <LoaderCircle className="h-5 w-5 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">{t('thinking')}</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="bg-card p-4 shrink-0">
        <div className="relative">
          <Textarea
            ref={inputRef}
            placeholder={t('textareaPlaceholder')}
            className="min-h-[48px] resize-none rounded-2xl pr-24 bg-input placeholder:text-muted-foreground/80"
            onKeyDown={handleKeyDown}
            disabled={isLoading || isVoiceMode || isConnecting}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
             <Button
              type="button"
              size="icon"
              variant={isVoiceMode ? 'destructive' : 'ghost'}
              disabled={isLoading}
              aria-label={t('useMicrophone')}
              onClick={onVoiceModeClick}
            >
              {isConnecting ? (
                  <LoaderCircle className="h-5 w-5 animate-spin" />
              ) : isVoiceMode ? (
                  <MicOff className="h-5 w-5" />
              ) : (
                  <AudioLines className="h-5 w-5" />
              )}
            </Button>
            <Button
              type="submit"
              size="icon"
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleSend}
              disabled={isLoading || isVoiceMode || isConnecting}
              aria-label={t('sendMessage')}
            >
              <SendHorizonal className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
