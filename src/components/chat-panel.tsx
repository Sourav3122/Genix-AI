'use client';

import { useEffect, useRef } from 'react';
import type { Message } from '@/lib/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { BotIcon } from '@/components/icons';
import { SendHorizonal, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

interface ChatPanelProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (query: string) => void;
}

export default function ChatPanel({ messages, isLoading, onSendMessage }: ChatPanelProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const viewport = scrollAreaRef.current?.querySelector('div[data-radix-scroll-area-viewport]');
    if (viewport) {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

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
    <div className="flex flex-1 flex-col lg:w-2/3 lg:border-r">
      <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <div className="space-y-6 p-4 sm:p-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex items-start gap-3 animate-in fade-in-0 slide-in-from-bottom-4 duration-500',
                message.role === 'user' ? 'flex-row-reverse' : ''
              )}
            >
              {message.role === 'assistant' && (
                <Avatar className="h-8 w-8 shrink-0 border">
                  <AvatarFallback className="bg-primary/20">
                    <BotIcon className="h-5 w-5 text-primary" />
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  'max-w-xl rounded-xl p-3 shadow-sm',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card'
                )}
              >
                <p className="whitespace-pre-wrap text-sm">{message.content}</p>
              </div>
            </div>
          ))}
          {isLoading && messages.length > 0 && (
            <div className="flex items-start gap-3">
              <Avatar className="h-8 w-8 shrink-0 border">
                  <AvatarFallback className="bg-primary/20">
                    <BotIcon className="h-5 w-5 text-primary" />
                  </AvatarFallback>
              </Avatar>
              <div className="flex items-center space-x-2 rounded-xl bg-card p-3 shadow-sm">
                <LoaderCircle className="h-5 w-5 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Thinking...</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="border-t bg-card/50 p-4">
        <div className="relative">
          <Textarea
            ref={inputRef}
            placeholder="Ask about coverage, deductibles, or providers..."
            className="min-h-[48px] resize-none rounded-2xl pr-16"
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full"
            onClick={handleSend}
            disabled={isLoading}
            aria-label="Send message"
          >
            <SendHorizonal className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
