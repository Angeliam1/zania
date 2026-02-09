import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { kenyaCounties } from '@/data/counties';
import { cn } from '@/lib/utils';
import { MapPin, Navigation } from 'lucide-react';

interface HomeDeliveryFormProps {
  county: string;
  city: string;
  address: string;
  landmarks: string;
  onChange: (field: string, value: string) => void;
  errors: Record<string, boolean>;
  clearError: (field: string) => void;
}

export const HomeDeliveryForm = ({
  county,
  city,
  address,
  landmarks,
  onChange,
  errors,
  clearError,
}: HomeDeliveryFormProps) => {
  const selectedCounty = kenyaCounties.find(c => c.name === county);

  const getInputClassName = (field: string) => {
    return cn(
      errors[field] && "border-destructive ring-1 ring-destructive focus-visible:ring-destructive"
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
        <MapPin className="h-4 w-4" />
        <span>Delivery Address</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className={cn(errors.county && "text-destructive")}>
            County *
          </Label>
          <Select 
            value={county} 
            onValueChange={(value) => {
              onChange('county', value);
              clearError('county');
            }}
          >
            <SelectTrigger className={getInputClassName('county')}>
              <SelectValue placeholder="Select county" />
            </SelectTrigger>
            <SelectContent>
              {kenyaCounties.map((c) => (
                <SelectItem key={c.name} value={c.name}>
                  <div className="flex justify-between items-center w-full">
                    <span>{c.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {c.deliveryCost === 0 ? 'Free' : `KSh ${c.deliveryCost}`}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedCounty && (
            <p className="text-xs text-muted-foreground mt-1">
              Delivery: {selectedCounty.deliveryDays === 1 ? 'Same day' : `${selectedCounty.deliveryDays} days`}
            </p>
          )}
        </div>
        
        <div>
          <Label htmlFor="city" className={cn(errors.city && "text-destructive")}>
            City/Town *
          </Label>
          {selectedCounty?.cities ? (
            <Select 
              value={city} 
              onValueChange={(value) => {
                onChange('city', value);
                clearError('city');
              }}
            >
              <SelectTrigger className={getInputClassName('city')}>
                <SelectValue placeholder="Select city/town" />
              </SelectTrigger>
              <SelectContent>
                {selectedCounty.cities.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              id="city"
              value={city}
              onChange={(e) => {
                onChange('city', e.target.value);
                clearError('city');
              }}
              placeholder="Enter city/town"
              className={getInputClassName('city')}
            />
          )}
        </div>
      </div>
      
      <div>
        <Label htmlFor="address" className={cn(errors.address && "text-destructive")}>
          Street Address / Building *
        </Label>
        <Textarea
          id="address"
          value={address}
          onChange={(e) => {
            onChange('address', e.target.value);
            clearError('address');
          }}
          placeholder="e.g. 123 Kimathi Street, Anniversary Towers, Floor 3, Apt 4B"
          className={cn("resize-none", getInputClassName('address'))}
          rows={2}
        />
      </div>
      
      <div>
        <Label htmlFor="landmarks" className="flex items-center gap-2">
          <Navigation className="h-3 w-3" />
          Landmarks (helps our riders find you faster)
        </Label>
        <Input
          id="landmarks"
          value={landmarks}
          onChange={(e) => onChange('landmarks', e.target.value)}
          placeholder="e.g. Near Naivas Supermarket, opposite KCB Bank, blue gate"
        />
      </div>
    </div>
  );
};
