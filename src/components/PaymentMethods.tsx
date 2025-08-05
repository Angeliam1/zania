import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Smartphone, CreditCard, Building, Truck } from 'lucide-react';

const PaymentMethods = () => {
  const paymentMethods = [
    {
      id: 'mpesa',
      name: 'M-Pesa',
      description: 'Pay securely with your M-Pesa account',
      icon: Smartphone,
      color: 'bg-green-600',
      popular: true,
      fees: 'No additional fees',
    },
    {
      id: 'mpesa_cod',
      name: 'M-Pesa on Delivery',
      description: 'Pay with M-Pesa when your order arrives',
      icon: Smartphone,
      color: 'bg-green-700',
      fees: 'KSh 50 handling fee',
      note: 'Available in major cities only',
    },
    {
      id: 'airtel',
      name: 'Airtel Money',
      description: 'Quick payments with Airtel Money',
      icon: Smartphone,
      color: 'bg-red-600',
      fees: 'No additional fees',
    },
    {
      id: 'airtel_cod',
      name: 'Airtel Money on Delivery',
      description: 'Pay with Airtel Money when your order arrives',
      icon: Smartphone,
      color: 'bg-red-700',
      fees: 'KSh 50 handling fee',
      note: 'Available in major cities only',
    },
    {
      id: 'bank',
      name: 'Bank Transfer',
      description: 'Direct bank transfer for large purchases',
      icon: Building,
      color: 'bg-blue-600',
      fees: 'Bank charges may apply',
    },
    {
      id: 'cod',
      name: 'Cash on Delivery',
      description: 'Pay cash when your order arrives',
      icon: Truck,
      color: 'bg-orange-600',
      fees: 'KSh 100 handling fee',
      note: 'Available in major cities only',
    },
  ];

  return (
    <div className="py-16 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Flexible Payment Options</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Choose from multiple secure payment methods designed for Kenyan customers. 
            We make it easy to shop with your preferred payment option.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {paymentMethods.map((method) => {
            const Icon = method.icon;
            return (
              <Card key={method.id} className="relative overflow-hidden hover:shadow-lg transition-shadow">
                {method.popular && (
                  <Badge className="absolute top-3 right-3 bg-primary">
                    Popular
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <div className={`w-16 h-16 ${method.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-lg">{method.name}</CardTitle>
                </CardHeader>
                <CardContent className="text-center space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {method.description}
                  </p>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-green-600">
                      {method.fees}
                    </p>
                    {method.note && (
                      <p className="text-xs text-orange-600">
                        {method.note}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Security & Trust */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-4 px-6 py-3 bg-card rounded-lg border">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium">SSL Secured</span>
            </div>
            <div className="w-px h-6 bg-border"></div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium">PCI Compliant</span>
            </div>
            <div className="w-px h-6 bg-border"></div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium">Licensed in Kenya</span>
            </div>
          </div>
        </div>

        {/* M-Pesa Integration Highlight */}
        <div className="mt-8 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
              <Smartphone className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-green-800 dark:text-green-200 mb-1">
                M-Pesa Express (STK Push)
              </h3>
              <p className="text-sm text-green-700 dark:text-green-300">
                Enter your phone number at checkout and approve the payment request on your phone. 
                It's that simple!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethods;