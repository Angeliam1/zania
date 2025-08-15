import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Mail, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useSecurityValidation } from '@/hooks/useSecurityValidation';

interface NewsletterSignupProps {
  className?: string;
  variant?: 'default' | 'minimal' | 'card';
  showIcon?: boolean;
}

const NewsletterSignup: React.FC<NewsletterSignupProps> = ({ 
  className = '', 
  variant = 'default',
  showIcon = true 
}) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { validateEmail, sanitizeInput } = useSecurityValidation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const sanitizedEmail = sanitizeInput(email.trim());
    
    if (!sanitizedEmail) {
      toast({
        title: "Email Required",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }

    if (!validateEmail(sanitizedEmail)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsSubscribed(true);
      setEmail('');
      
      toast({
        title: "Successfully Subscribed!",
        description: "Thank you for subscribing to our newsletter. Check your email for a confirmation.",
      });
    } catch (error) {
      toast({
        title: "Subscription Failed",
        description: "Unable to subscribe at this time. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubscribed) {
    return (
      <div className={`text-center p-6 ${className}`}>
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 text-green-600 rounded-full mb-4">
          <Check className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-semibold text-green-600 mb-2">Thank You!</h3>
        <p className="text-muted-foreground">You've successfully subscribed to our newsletter.</p>
      </div>
    );
  }

  const formContent = (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={isLoading}
        className="flex-1"
        required
      />
      <Button type="submit" disabled={isLoading} className="shrink-0">
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
        ) : (
          showIcon && <Mail className="w-4 h-4 mr-2" />
        )}
        {isLoading ? 'Subscribing...' : 'Subscribe'}
      </Button>
    </form>
  );

  if (variant === 'card') {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 text-primary rounded-lg mb-3">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Stay Updated</h3>
            <p className="text-sm text-muted-foreground">
              Get the latest deals and product updates delivered to your inbox.
            </p>
          </div>
          {formContent}
          <p className="text-xs text-muted-foreground mt-2 text-center">
            We respect your privacy. Unsubscribe at any time.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (variant === 'minimal') {
    return (
      <div className={className}>
        {formContent}
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold mb-2">Subscribe to Our Newsletter</h3>
        <p className="text-sm text-muted-foreground">
          Get exclusive deals, new product alerts, and tech tips delivered to your inbox.
        </p>
      </div>
      {formContent}
      <p className="text-xs text-muted-foreground mt-2 text-center">
        We respect your privacy. No spam, unsubscribe at any time.
      </p>
    </div>
  );
};

export default NewsletterSignup;