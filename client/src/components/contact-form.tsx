import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const formId = import.meta.env.VITE_FORMSPREE_ID;
  if (!formId || !/^[a-z0-9]+$/i.test(formId)) {
    return <p>Contact form unavailable. Do not send bank statements or account details.</p>;
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    
    try {
      const response = await fetch('https://formspree.io/f/' + formId, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        toast({
          title: "Message sent!",
          description: "Thank you for your message. We'll get back to you soon.",
        });
        (e.target as HTMLFormElement).reset();
      } else {
        throw new Error('Failed to send message');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again later.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="rounded-xl p-8 border border-border shadow-sm" data-testid="contact-form">
      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                Name
              </Label>
              <Input
                type="text"
                id="name"
                name="name"
                required
                placeholder="Your name"
                className="w-full"
                data-testid="input-name"
              />
            </div>
            <div>
              <Label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                Email
              </Label>
              <Input
                type="email"
                id="email"
                name="email"
                required
                placeholder="your@email.com"
                className="w-full"
                data-testid="input-email"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="subject" className="block text-sm font-medium text-foreground mb-2">
              Subject
            </Label>
            <Select name="subject" required>
              <SelectTrigger className="w-full" data-testid="select-subject">
                <SelectValue placeholder="Select a topic..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="technical">Technical Support</SelectItem>
                <SelectItem value="feature">Feature Request</SelectItem>
                <SelectItem value="business">Business Inquiry</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
              Message
            </Label>
            <Textarea
              id="message"
              name="message"
              rows={5}
              required
              placeholder="Tell us how we can help..."
              className="w-full resize-none"
              data-testid="textarea-message"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-primary text-primary-foreground px-6 py-4 hover:bg-primary/90"
            disabled={isSubmitting}
            data-testid="button-send-message"
          >
            <Send className="mr-2 h-4 w-4" />
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
