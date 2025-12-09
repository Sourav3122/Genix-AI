import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MessageSquare } from 'lucide-react';

export function ContactCard() {
  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="font-headline text-lg">Contact Support</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button variant="outline" className="w-full justify-start gap-2">
          <Mail className="h-4 w-4 text-muted-foreground" />
          Email Support
        </Button>
        <Button variant="outline" className="w-full justify-start gap-2">
          <Phone className="h-4 w-4 text-muted-foreground" />
          Call Us
        </Button>
        <Button variant="outline" className="w-full justify-start gap-2">
          <MessageSquare className="h-4 w-4 text-muted-foreground" />
          Start Live Chat
        </Button>
      </CardContent>
    </Card>
  );
}
