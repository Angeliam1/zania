import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Truck, Clock, MapPin, Package } from 'lucide-react';

const ShippingPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-8">Shipping Information</h1>
          <p className="text-lg text-center text-muted-foreground mb-12">
            Everything you need to know about our delivery services
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Truck className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">Delivery Options</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium">Standard Delivery</h3>
                  <p className="text-sm text-muted-foreground">3-5 business days</p>
                  <p className="text-sm text-muted-foreground">KSh 200 - KSh 500 (depending on location)</p>
                </div>
                <div>
                  <h3 className="font-medium">Express Delivery</h3>
                  <p className="text-sm text-muted-foreground">1-2 business days</p>
                  <p className="text-sm text-muted-foreground">KSh 500 - KSh 800 (depending on location)</p>
                </div>
                <div>
                  <h3 className="font-medium">Same Day Delivery</h3>
                  <p className="text-sm text-muted-foreground">Available in Nairobi & surrounding areas</p>
                  <p className="text-sm text-muted-foreground">KSh 800 - KSh 1,200</p>
                </div>
              </div>
            </div>

            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <MapPin className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">Coverage Areas</h2>
              </div>
              <div className="space-y-2">
                <p className="text-sm"><strong>Nairobi:</strong> Same day & next day delivery</p>
                <p className="text-sm"><strong>Central Kenya:</strong> 1-2 business days</p>
                <p className="text-sm"><strong>Major Towns:</strong> 2-3 business days</p>
                <p className="text-sm"><strong>Remote Areas:</strong> 3-5 business days</p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Package className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">Packaging & Handling</h2>
              </div>
              <ul className="space-y-2 text-muted-foreground">
                <li>• All items are carefully packaged to prevent damage during transit</li>
                <li>• Fragile items receive extra protective packaging</li>
                <li>• Large appliances are delivered by our specialized team</li>
                <li>• Installation services available for appliances (additional charges apply)</li>
              </ul>
            </div>

            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Clock className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">Processing Time</h2>
              </div>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Orders placed before 2:00 PM are processed the same day</li>
                <li>• Orders placed after 2:00 PM are processed the next business day</li>
                <li>• Weekend orders are processed on Monday</li>
                <li>• You'll receive tracking information once your order ships</li>
              </ul>
            </div>

            <div className="bg-primary/10 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Free Shipping</h2>
              <p className="text-muted-foreground">
                Enjoy free standard shipping on orders over KSh 10,000 within Nairobi and KSh 15,000 for other areas in Kenya.
              </p>
            </div>

            <div className="text-center">
              <p className="text-muted-foreground">
                Need help with shipping? Contact us at <strong>+254725333337</strong> or <strong>info@digitalden.co.ke</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ShippingPage;