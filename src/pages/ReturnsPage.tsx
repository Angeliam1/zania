import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { RotateCcw, Shield, Clock, CheckCircle } from 'lucide-react';

const ReturnsPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-8">Returns & Refunds</h1>
          <p className="text-lg text-center text-muted-foreground mb-12">
            Your satisfaction is our priority. Learn about our hassle-free return policy.
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <RotateCcw className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">Return Policy</h2>
              </div>
              <ul className="space-y-2 text-muted-foreground">
                <li>• 30-day return window from delivery date</li>
                <li>• Items must be in original packaging</li>
                <li>• Products must be unused and in resalable condition</li>
                <li>• Original receipt or order confirmation required</li>
                <li>• Free returns for defective or damaged items</li>
              </ul>
            </div>

            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Shield className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">Refund Process</h2>
              </div>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Refunds processed within 7-10 business days</li>
                <li>• Original payment method will be credited</li>
                <li>• M-PESA refunds: 1-3 business days</li>
                <li>• Bank transfers: 5-7 business days</li>
                <li>• Email confirmation sent when refund is processed</li>
              </ul>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Clock className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">How to Return an Item</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">1</div>
                  <div>
                    <h3 className="font-medium">Contact Customer Service</h3>
                    <p className="text-sm text-muted-foreground">Call +254725333337 or email info@digitalden.co.ke to initiate a return</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">2</div>
                  <div>
                    <h3 className="font-medium">Receive Return Authorization</h3>
                    <p className="text-sm text-muted-foreground">We'll provide you with a return authorization number and instructions</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">3</div>
                  <div>
                    <h3 className="font-medium">Package & Ship</h3>
                    <p className="text-sm text-muted-foreground">Pack item securely in original packaging and ship to our return center</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">4</div>
                  <div>
                    <h3 className="font-medium">Receive Refund</h3>
                    <p className="text-sm text-muted-foreground">Once we receive and inspect the item, your refund will be processed</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <CheckCircle className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">Non-Returnable Items</h2>
              </div>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Personal care items (for hygiene reasons)</li>
                <li>• Software products (once opened/activated)</li>
                <li>• Custom or personalized items</li>
                <li>• Items damaged by misuse or normal wear</li>
                <li>• Items returned after 30-day window</li>
              </ul>
            </div>

            <div className="bg-primary/10 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Customer Satisfaction Guarantee</h2>
              <p className="text-muted-foreground">
                If you're not completely satisfied with your purchase, we'll work with you to find a solution. 
                Your happiness is our priority, and we stand behind every product we sell.
              </p>
            </div>

            <div className="text-center">
              <p className="text-muted-foreground">
                Questions about returns? Contact us at <strong>+254725333337</strong> or <strong>info@digitalden.co.ke</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ReturnsPage;