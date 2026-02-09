export interface PickupLocation {
  id: string;
  name: string;
  address: string;
  county: string;
  city: string;
  operatingHours: string;
  phone?: string;
  isActive: boolean;
}

export const pickupLocations: PickupLocation[] = [
  {
    id: 'pl-1',
    name: 'Digital Den HQ - Nairobi CBD',
    address: 'Kimathi Street, Anniversary Towers, Ground Floor',
    county: 'Nairobi',
    city: 'Nairobi CBD',
    operatingHours: 'Mon-Sat: 8AM - 6PM',
    phone: '+254 700 123 456',
    isActive: true,
  },
  {
    id: 'pl-2',
    name: 'Digital Den - Westlands',
    address: 'Sarit Centre, 2nd Floor, Shop 234',
    county: 'Nairobi',
    city: 'Westlands',
    operatingHours: 'Mon-Sun: 9AM - 8PM',
    phone: '+254 700 123 457',
    isActive: true,
  },
  {
    id: 'pl-3',
    name: 'Digital Den - Mombasa',
    address: 'City Mall, Ground Floor, Shop 12',
    county: 'Mombasa',
    city: 'Mombasa Island',
    operatingHours: 'Mon-Sat: 9AM - 7PM',
    phone: '+254 700 123 458',
    isActive: true,
  },
  {
    id: 'pl-4',
    name: 'Digital Den - Kisumu',
    address: 'Mega Plaza, 1st Floor',
    county: 'Kisumu',
    city: 'Kisumu',
    operatingHours: 'Mon-Sat: 8AM - 6PM',
    phone: '+254 700 123 459',
    isActive: true,
  },
  {
    id: 'pl-5',
    name: 'Digital Den - Nakuru',
    address: 'Westside Mall, Ground Floor',
    county: 'Nakuru',
    city: 'Nakuru',
    operatingHours: 'Mon-Sat: 8AM - 6PM',
    phone: '+254 700 123 460',
    isActive: true,
  },
  {
    id: 'pl-6',
    name: 'Partner Pickup - G4S Eldoret',
    address: 'G4S Depot, Uganda Road',
    county: 'Uasin Gishu',
    city: 'Eldoret',
    operatingHours: 'Mon-Fri: 8AM - 5PM',
    isActive: true,
  },
  {
    id: 'pl-7',
    name: 'Partner Pickup - Fargo Thika',
    address: 'Fargo Courier Office, Kenyatta Highway',
    county: 'Kiambu',
    city: 'Thika',
    operatingHours: 'Mon-Sat: 8AM - 6PM',
    isActive: true,
  },
];
