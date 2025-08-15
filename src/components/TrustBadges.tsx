import React from 'react';
import { Shield, Truck, RefreshCw, HeadphonesIcon, Award, CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface TrustBadge {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  color: string;
}

const trustBadges: TrustBadge[] = [
  {
    icon: Shield,
    title: "100% Authentic",
    description: "All products are genuine and come with manufacturer warranty",
    color: "text-green-600"
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Same day delivery in Nairobi, next day nationwide",
    color: "text-blue-600"
  },
  {
    icon: RefreshCw,
    title: "Easy Returns",
    description: "30-day hassle-free returns and exchanges",
    color: "text-purple-600"
  },
  {
    icon: HeadphonesIcon,
    title: "24/7 Support",
    description: "Round-the-clock customer service and technical support",
    color: "text-orange-600"
  },
  {
    icon: Award,
    title: "Best Prices",
    description: "Competitive prices with price match guarantee",
    color: "text-red-600"
  },
  {
    icon: CheckCircle,
    title: "Secure Shopping",
    description: "Safe and secure payment processing",
    color: "text-indigo-600"
  }
];

interface TrustBadgesProps {
  className?: string;
  variant?: 'grid' | 'horizontal' | 'compact';
  showTitle?: boolean;
  limit?: number;
}

const TrustBadges: React.FC<TrustBadgesProps> = ({ 
  className = '', 
  variant = 'grid',
  showTitle = true,
  limit 
}) => {
  const displayedBadges = limit ? trustBadges.slice(0, limit) : trustBadges;

  if (variant === 'horizontal') {
    return (
      <section className={`py-8 bg-muted/30 ${className}`}>
        <div className="container mx-auto px-4">
          {showTitle && (
            <div className="text-center mb-8">
              <h2 className="text-xl md:text-2xl font-bold mb-2">Why Choose Digital Den?</h2>
              <p className="text-muted-foreground">Your trusted partner for electronics and home essentials</p>
            </div>
          )}
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {displayedBadges.map((badge, index) => (
              <div key={index} className="text-center group">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-background rounded-full shadow-sm group-hover:shadow-md transition-shadow mb-3">
                  <badge.icon className={`w-6 h-6 ${badge.color}`} />
                </div>
                <h3 className="font-semibold text-sm mb-1">{badge.title}</h3>
                <p className="text-xs text-muted-foreground leading-tight">{badge.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`grid grid-cols-2 md:grid-cols-3 gap-4 ${className}`}>
        {displayedBadges.map((badge, index) => (
          <div key={index} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
            <badge.icon className={`w-5 h-5 ${badge.color} flex-shrink-0`} />
            <div>
              <h3 className="font-semibold text-sm">{badge.title}</h3>
              <p className="text-xs text-muted-foreground">{badge.description}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className={`py-12 ${className}`}>
      <div className="container mx-auto px-4">
        {showTitle && (
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Why Shop With Us?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We're committed to providing you with the best shopping experience, from authentic products to exceptional service.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedBadges.map((badge, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-0 bg-gradient-to-br from-background to-muted/30">
              <CardContent className="p-6 text-center">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 group-hover:scale-110 transition-transform bg-gradient-to-br from-${badge.color.split('-')[1]}-50 to-${badge.color.split('-')[1]}-100`}>
                  <badge.icon className={`w-8 h-8 ${badge.color}`} />
                </div>
                <h3 className="font-semibold text-lg mb-2">{badge.title}</h3>
                <p className="text-muted-foreground text-sm">{badge.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;