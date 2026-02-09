import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { User, Phone, Mail } from 'lucide-react';

interface GuestContactFormProps {
  name: string;
  phone: string;
  email: string;
  onChange: (field: string, value: string) => void;
  errors: Record<string, boolean>;
  clearError: (field: string) => void;
}

export const GuestContactForm = ({
  name,
  phone,
  email,
  onChange,
  errors,
  clearError,
}: GuestContactFormProps) => {
  const getInputClassName = (field: string) => {
    return cn(
      errors[field] && "border-destructive ring-1 ring-destructive focus-visible:ring-destructive"
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <User className="h-4 w-4" />
        <span>Contact Details</span>
      </div>

      <div>
        <Label htmlFor="name" className={cn(errors.name && "text-destructive")}>
          Full Name *
        </Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => {
            onChange('name', e.target.value);
            clearError('name');
          }}
          placeholder="John Doe"
          className={getInputClassName('name')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="phone" className={cn(errors.phone && "text-destructive")}>
            <span className="flex items-center gap-1.5">
              <Phone className="h-3 w-3" />
              Phone Number *
            </span>
          </Label>
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => {
              onChange('phone', e.target.value);
              clearError('phone');
            }}
            placeholder="+254 712 345 678"
            className={getInputClassName('phone')}
          />
          {errors.phone && phone && (
            <p className="text-xs text-destructive mt-1">Enter a valid phone number</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="email" className={cn(errors.email && "text-destructive")}>
            <span className="flex items-center gap-1.5">
              <Mail className="h-3 w-3" />
              Email (optional)
            </span>
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              onChange('email', e.target.value);
              clearError('email');
            }}
            placeholder="your@email.com"
            className={getInputClassName('email')}
          />
          {errors.email && email && (
            <p className="text-xs text-destructive mt-1">Enter a valid email</p>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            For order confirmation & tracking link
          </p>
        </div>
      </div>
    </div>
  );
};
