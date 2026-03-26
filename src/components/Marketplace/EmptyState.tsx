import React from 'react';
import { Package, AlertTriangle, RefreshCw, SearchX, ShoppingCart, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type EmptyStateVariant = 'empty' | 'error' | 'loading' | 'no-results' | 'empty-cart';

interface EmptyStateProps {
  variant: EmptyStateVariant;
  title?: string;
  message?: string;
  onRetry?: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

const config: Record<EmptyStateVariant, { icon: React.ElementType; defaultTitle: string; defaultMessage: string; iconBg: string; iconColor: string }> = {
  empty: {
    icon: Package,
    defaultTitle: 'Nothing here yet',
    defaultMessage: 'Items will appear here once available.',
    iconBg: 'bg-muted',
    iconColor: 'text-muted-foreground',
  },
  error: {
    icon: AlertTriangle,
    defaultTitle: 'Something went wrong',
    defaultMessage: 'We couldn\'t load this content. Please try again.',
    iconBg: 'bg-destructive/10',
    iconColor: 'text-destructive',
  },
  loading: {
    icon: Loader2,
    defaultTitle: 'Loading...',
    defaultMessage: 'Please wait while we fetch the data.',
    iconBg: 'bg-accent/10',
    iconColor: 'text-accent',
  },
  'no-results': {
    icon: SearchX,
    defaultTitle: 'No results found',
    defaultMessage: 'Try adjusting your search or filters.',
    iconBg: 'bg-muted',
    iconColor: 'text-muted-foreground',
  },
  'empty-cart': {
    icon: ShoppingCart,
    defaultTitle: 'Your cart is empty',
    defaultMessage: 'Browse products and add items to your cart.',
    iconBg: 'bg-accent/10',
    iconColor: 'text-accent',
  },
};

const EmptyState = ({ variant, title, message, onRetry, actionLabel, onAction }: EmptyStateProps) => {
  const { icon: Icon, defaultTitle, defaultMessage, iconBg, iconColor } = config[variant];

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className={`w-16 h-16 rounded-2xl ${iconBg} flex items-center justify-center mb-4`}>
        <Icon className={`w-8 h-8 ${iconColor} ${variant === 'loading' ? 'animate-spin' : ''}`} />
      </div>
      <h3 className="text-base font-bold text-foreground mb-1">{title || defaultTitle}</h3>
      <p className="text-sm text-muted-foreground max-w-xs">{message || defaultMessage}</p>
      <div className="flex gap-3 mt-5">
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry} className="rounded-xl gap-2">
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </Button>
        )}
        {onAction && (
          <Button size="sm" onClick={onAction} className="rounded-xl">
            {actionLabel || 'Browse'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
