import React, { useState, useEffect } from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { kenyaCounties } from '@/data/counties';

interface LocationSelectorProps {
  onLocationChange?: (county: string, city?: string) => void;
  compact?: boolean;
}

const LocationSelector: React.FC<LocationSelectorProps> = ({ 
  onLocationChange, 
  compact = false 
}) => {
  const [selectedCounty, setSelectedCounty] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [deliveryEstimate, setDeliveryEstimate] = useState('');

  // Load saved location from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('userLocation');
    if (saved) {
      const { county, city } = JSON.parse(saved);
      setSelectedCounty(county || '');
      setSelectedCity(city || '');
    } else {
      // Default to Nairobi
      setSelectedCounty('Nairobi');
      setSelectedCity('Nairobi CBD');
    }
  }, []);

  // Calculate delivery estimate based on location
  useEffect(() => {
    if (selectedCounty) {
      const majorCities = ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret'];
      const countyData = kenyaCounties.find(c => c.name === selectedCounty);
      
      if (majorCities.includes(selectedCounty)) {
        setDeliveryEstimate('Same day delivery available');
      } else if (countyData?.cities && countyData.cities.length > 0) {
        setDeliveryEstimate('1-2 days delivery');
      } else {
        setDeliveryEstimate('2-3 days delivery');
      }
    }
  }, [selectedCounty, selectedCity]);

  const handleLocationUpdate = () => {
    const location = { county: selectedCounty, city: selectedCity };
    localStorage.setItem('userLocation', JSON.stringify(location));
    onLocationChange?.(selectedCounty, selectedCity);
    setIsOpen(false);
  };

  const displayText = compact 
    ? selectedCounty 
    : `Deliver to ${selectedCity || selectedCounty || 'Select location'}`;

  if (compact) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="flex items-center gap-1">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="text-sm">{displayText}</span>
            <ChevronDown className="w-3 h-3" />
          </Button>
        </DialogTrigger>
        <LocationDialog 
          selectedCounty={selectedCounty}
          selectedCity={selectedCity}
          setSelectedCounty={setSelectedCounty}
          setSelectedCity={setSelectedCity}
          deliveryEstimate={deliveryEstimate}
          onSave={handleLocationUpdate}
        />
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2 bg-white">
          <MapPin className="w-4 h-4 text-primary" />
          <div className="text-left">
            <div className="text-sm font-medium">{displayText}</div>
            {deliveryEstimate && (
              <div className="text-xs text-muted-foreground">{deliveryEstimate}</div>
            )}
          </div>
          <ChevronDown className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <LocationDialog 
        selectedCounty={selectedCounty}
        selectedCity={selectedCity}
        setSelectedCounty={setSelectedCounty}
        setSelectedCity={setSelectedCity}
        deliveryEstimate={deliveryEstimate}
        onSave={handleLocationUpdate}
      />
    </Dialog>
  );
};

interface LocationDialogProps {
  selectedCounty: string;
  selectedCity: string;
  setSelectedCounty: (county: string) => void;
  setSelectedCity: (city: string) => void;
  deliveryEstimate: string;
  onSave: () => void;
}

const LocationDialog: React.FC<LocationDialogProps> = ({
  selectedCounty,
  selectedCity,
  setSelectedCounty,
  setSelectedCity,
  deliveryEstimate,
  onSave
}) => {
  const selectedCountyData = kenyaCounties.find(c => c.name === selectedCounty);

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          Choose your location
        </DialogTitle>
      </DialogHeader>
      
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">County</label>
          <Select value={selectedCounty} onValueChange={(value) => {
            setSelectedCounty(value);
            setSelectedCity(''); // Reset city when county changes
          }}>
            <SelectTrigger>
              <SelectValue placeholder="Select county" />
            </SelectTrigger>
            <SelectContent>
              {kenyaCounties.map((county) => (
                <SelectItem key={county.name} value={county.name}>
                  {county.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedCountyData?.cities && selectedCountyData.cities.length > 0 && (
          <div>
            <label className="text-sm font-medium mb-2 block">City/Area</label>
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger>
                <SelectValue placeholder="Select city or area" />
              </SelectTrigger>
              <SelectContent>
                {selectedCountyData.cities.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {deliveryEstimate && selectedCounty && (
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                Delivery Info
              </Badge>
            </div>
            <p className="text-sm text-green-700 mt-1">{deliveryEstimate}</p>
          </div>
        )}

        <Button 
          onClick={onSave} 
          className="w-full"
          disabled={!selectedCounty}
        >
          Update Location
        </Button>
      </div>
    </DialogContent>
  );
};

export default LocationSelector;