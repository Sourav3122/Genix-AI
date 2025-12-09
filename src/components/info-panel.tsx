import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Mail, Phone, MessageSquare } from 'lucide-react';

export default function InfoPanel() {
  const assistantAvatar = PlaceHolderImages.find(img => img.id === 'assistant-avatar');

  return (
    <aside className="hidden lg:flex lg:w-1/3 bg-muted flex-col rounded-tl-2xl rounded-bl-2xl">
      <ScrollArea className="h-full">
        <div className="flex flex-col items-center space-y-6 p-6 text-center">
          <Avatar className="h-32 w-32 border-4 border-white shadow-lg">
            {assistantAvatar && <AvatarImage src={assistantAvatar.imageUrl} data-ai-hint={assistantAvatar.imageHint} />}
            <AvatarFallback>G</AvatarFallback>
          </Avatar>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              Genix
            </h2>
            <p className="text-sm text-foreground/70">
              Your Healthcare AI Assistant
            </p>
            <Badge variant="outline" className="bg-background text-foreground border-transparent">Available</Badge>
          </div>
          <p className="text-sm text-foreground/90 max-w-xs px-4">
            I am here to assist you with your healthcare insurance needs. Feel free to ask me anything about plans, coverage, or finding the right provider.
          </p>

          <div className="w-full space-y-3 pt-4 text-left px-4">
            <div className="flex items-center gap-3 text-sm text-foreground/90">
              <Mail className="h-4 w-4 text-foreground/90" />
              <span>genix@aigenixsolutions.com</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-foreground/90">
              <Phone className="h-4 w-4 text-foreground/90" />
              <span>(555) 123-4567</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-foreground/90">
              <MessageSquare className="h-4 w-4 text-foreground/90" />
              <span>Online Chat</span>
            </div>
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
