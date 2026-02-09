import React from 'react';
import { MapPin, Clock, Phone, CheckCircle2 } from 'lucide-react';
import { pickupLocations, PickupLocation } from '@/data/pickupLocations';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PickupLocationSelectorProps {
  selectedLocationId: string;
  onSelect: (location: PickupLocation) => void;
  hasError?: boolean;
}

export const PickupLocationSelector = ({
  selectedLocationId,
  onSelect,
  hasError,
}: PickupLocationSelectorProps) => {
  const activeLocations = pickupLocations.filter(loc => loc.isActive);

  return (
    <div className="space-y-3">
      <h4 className={cn(
        "font-medium text-sm uppercase tracking-wide",
        hasError ? "text-destructive" : "text-muted-foreground"
      )}>
        Select Pickup Location *
      </h4>
      
      {hasError && (
        <p className="text-sm text-destructive">Please select a pickup location</p>
      )}
      
      <ScrollArea className="h-[280px] pr-4">
        <div className="space-y-2">
          {activeLocations.map((location) => {
            const isSelected = selectedLocationId === location.id;
            
            return (
              <button
                key={location.id}
                type="button"
                onClick={() => onSelect(location)}
                className={cn(
                  "w-full flex items-start gap-3 p-4 rounded-lg border transition-all text-left",
                  "hover:border-primary/50 hover:bg-primary/5",
                  isSelected 
                    ? "border-primary bg-primary/5" 
                    : "border-border"
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg flex-shrink-0 mt-0.5",
                  isSelected ? "bg-primary text-primary-foreground" : "bg-muted"
                )}>
                  <MapPin className="h-4 w-4" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">{location.name}</p>
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {location.address}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {location.city}, {location.county}
                  </p>
                  
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {location.operatingHours}
                    </span>
                    {location.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {location.phone}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
