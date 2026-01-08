import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface BackToTopProps {
  className?: string;
  threshold?: number;
}

const BackToTop: React.FC<BackToTopProps> = ({ 
  className,
  threshold = 400 
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > threshold);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <Button
      onClick={scrollToTop}
      size="icon"
      className={cn(
        'fixed right-4 z-40 rounded-full shadow-lg transition-all duration-300',
        'bg-primary hover:bg-primary/90',
        'w-12 h-12',
        isVisible 
          ? 'bottom-24 md:bottom-8 opacity-100 translate-y-0' 
          : 'bottom-24 md:bottom-8 opacity-0 translate-y-4 pointer-events-none',
        className
      )}
      aria-label="Back to top"
    >
      <ArrowUp className="w-5 h-5" />
    </Button>
  );
};

export default BackToTop;
