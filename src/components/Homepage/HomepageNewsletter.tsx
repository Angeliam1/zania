import React, { useState } from 'react';
import { Mail, Check, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { useSecurityValidation } from '@/hooks/useSecurityValidation';

const HomepageNewsletter = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { validateEmail, sanitizeInput } = useSecurityValidation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedEmail = sanitizeInput(email.trim());
    if (!sanitizedEmail || !validateEmail(sanitizedEmail)) {
      toast({ title: "Invalid Email", description: "Please enter a valid email.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsSubscribed(true);
    setEmail('');
    toast({ title: "Subscribed!", description: "Welcome to the ZANIA community." });
    setIsLoading(false);
  };

  return (
    <section className="px-3 md:px-4 lg:px-6 py-4">
      <div className="bg-primary rounded-xl p-5 md:p-8 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary-foreground/5 rounded-full" />
        <div className="relative z-10 max-w-lg mx-auto text-center">
          <h2 className="text-base md:text-lg font-bold text-primary-foreground mb-1">
            Why Shop on Zania?
          </h2>
          <p className="text-xs text-primary-foreground/60 mb-4">
            Get the best offers delivered to your inbox
          </p>

          {isSubscribed ? (
            <div className="flex items-center justify-center gap-2 bg-primary-foreground/10 rounded-lg py-2.5 px-4">
              <Check className="w-4 h-4 text-green-300" />
              <span className="text-primary-foreground text-sm font-medium">You're subscribed!</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex gap-2 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Email address here"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="flex-1 bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/40 rounded-lg h-10 text-sm"
              />
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg h-10 px-5 font-bold text-xs"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-accent-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Subscribe'
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default HomepageNewsletter;
