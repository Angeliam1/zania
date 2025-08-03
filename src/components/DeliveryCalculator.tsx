import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Truck, Clock, MapPin, CheckCircle } from 'lucide-react';
import { kenyaCounties } from '@/data/counties';

const DeliveryCalculator = () => {
  const [selectedCounty, setSelectedCounty] = useState<string>('');
  const [orderValue, setOrderValue] = useState(3000);

  const selectedCountyData = kenyaCounties.find(county => county.name === selectedCounty);
  const freeDeliveryThreshold = 5000;

  const getDeliveryInfo = () => {
    if (!selectedCountyData) return null;

    const deliveryCost = orderValue >= freeDeliveryThreshold ? 0 : selectedCountyData.deliveryCost;
    const estimatedDays = selectedCountyData.deliveryDays;
    const cashOnDelivery = selectedCountyData.cashOnDelivery;

    return {
      cost: deliveryCost,
      days: estimatedDays,
      cod: cashOnDelivery,
      free: orderValue >= freeDeliveryThreshold,
    };
  };

  const deliveryInfo = getDeliveryInfo();

  return (
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Delivery Across Kenya</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We deliver to all 47 counties in Kenya. Check delivery time and costs for your location.
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Delivery Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* County Selection */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Select your county
                </label>
                <Select value={selectedCounty} onValueChange={setSelectedCounty}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose your county" />
                  </SelectTrigger>
                  <SelectContent>
                    {kenyaCounties.map((county) => (
                      <SelectItem key={county.name} value={county.name}>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {county.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Order Value Simulator */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Order value (for calculation)
                </label>
                <div className="flex gap-2">
                  <Button
                    variant={orderValue === 3000 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setOrderValue(3000)}
                  >
                    KSh 3,000
                  </Button>
                  <Button
                    variant={orderValue === 5000 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setOrderValue(5000)}
                  >
                    KSh 5,000
                  </Button>
                  <Button
                    variant={orderValue === 10000 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setOrderValue(10000)}
                  >
                    KSh 10,000
                  </Button>
                </div>
              </div>

              {/* Delivery Information */}
              {deliveryInfo && (
                <div className="border rounded-lg p-4 bg-muted/50">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Clock className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Delivery Time</p>
                        <p className="font-semibold">
                          {deliveryInfo.days} {deliveryInfo.days === 1 ? 'day' : 'days'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <Truck className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Delivery Cost</p>
                        <p className="font-semibold">
                          {deliveryInfo.free ? (
                            <span className="text-green-600">FREE</span>
                          ) : (
                            `KSh ${deliveryInfo.cost}`
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        deliveryInfo.cod ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        <CheckCircle className={`h-5 w-5 ${
                          deliveryInfo.cod ? 'text-green-600' : 'text-red-600'
                        }`} />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Cash on Delivery</p>
                        <p className="font-semibold">
                          {deliveryInfo.cod ? 'Available' : 'Not Available'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {!deliveryInfo.free && (
                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        💡 <strong>Tip:</strong> Add KSh {(freeDeliveryThreshold - orderValue).toLocaleString()} 
                        more to your order to get free delivery!
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Special Delivery Features */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-sm">Express Delivery</h4>
                    <p className="text-xs text-muted-foreground">
                      Same day delivery available in Nairobi CBD
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-sm">Pickup Points</h4>
                    <p className="text-xs text-muted-foreground">
                      Collect from our pickup points in major towns
                    </p>
                  </div>
                </div>
              </div>

              {/* Free Delivery Badge */}
              <div className="text-center">
                <Badge variant="secondary" className="px-4 py-2">
                  🚚 Free delivery on orders above KSh {freeDeliveryThreshold.toLocaleString()}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DeliveryCalculator;