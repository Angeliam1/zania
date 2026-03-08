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
    toast({ title: "Subscribed!", description: "Welcome to the Digital Den community." });
    setIsLoading(false);
  };

  return (
    <section className="px-3 md:px-4 lg:px-6 py-6">
      <div className="bg-gradient-to-br from-primary via-primary to-primary/80 rounded-2xl p-6 md:p-10 text-center relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-foreground/5 rounded-full" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-primary-foreground/5 rounded-full" />

        <div className="relative z-10 max-w-md mx-auto">
          <div className="w-12 h-12 bg-primary-foreground/15 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Mail className="w-6 h-6 text-primary-foreground" />
          </div>
          <h2 className="text-xl md:text-2xl font-black text-primary-foreground mb-2 tracking-tight">
            Get Exclusive Deals
          </h2>
          <p className="text-sm text-primary-foreground/70 mb-5">
            Subscribe for flash sale alerts, new arrivals, and member-only discounts.
          </p>

          {isSubscribed ? (
            <div className="flex items-center justify-center gap-2 bg-primary-foreground/15 backdrop-blur-sm rounded-xl py-3 px-5">
              <Check className="w-5 h-5 text-green-300" />
              <span className="text-primary-foreground font-semibold text-sm">You're in! Check your inbox.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="flex-1 bg-primary-foreground/15 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/40 rounded-xl h-11 backdrop-blur-sm focus-visible:ring-primary-foreground/30"
              />
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 rounded-xl h-11 px-5 font-bold text-sm shadow-lg"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-1.5" />
                    Subscribe
                  </>
                )}
              </Button>
            </form>
          )}
          <p className="text-[10px] text-primary-foreground/40 mt-3">
            No spam. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
};

export default HomepageNewsletter;
