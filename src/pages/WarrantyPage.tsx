import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Shield, Wrench, Clock, Award } from 'lucide-react';

const WarrantyPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-8">Warranty Information</h1>
          <p className="text-lg text-center text-muted-foreground mb-12">
            Comprehensive warranty coverage for your peace of mind
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Shield className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">Warranty Coverage</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium">Electronics</h3>
                  <p className="text-sm text-muted-foreground">1-3 years manufacturer warranty</p>
                </div>
                <div>
                  <h3 className="font-medium">Home Appliances</h3>
                  <p className="text-sm text-muted-foreground">1-5 years comprehensive warranty</p>
                </div>
                <div>
                  <h3 className="font-medium">Beddings & Furniture</h3>
                  <p className="text-sm text-muted-foreground">6 months - 2 years quality guarantee</p>
                </div>
                <div>
                  <h3 className="font-medium">Extended Warranty</h3>
                  <p className="text-sm text-muted-foreground">Available for most products</p>
                </div>
              </div>
            </div>

            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Wrench className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">What's Covered</h2>
              </div>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Manufacturing defects</li>
                <li>• Electrical component failures</li>
                <li>• Parts replacement</li>
                <li>• Free repair services</li>
                <li>• Technical support</li>
                <li>• Software issues (for electronics)</li>
              </ul>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Clock className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">Warranty Periods by Category</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="font-medium">Electronics</h3>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>• Smartphones: 1-2 years</p>
                    <p>• Laptops: 1-3 years</p>
                    <p>• TVs: 1-2 years</p>
                    <p>• Audio devices: 1 year</p>
                    <p>• Gaming consoles: 1-2 years</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <h3 className="font-medium">Appliances</h3>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>• Refrigerators: 2-5 years</p>
                    <p>• Washing machines: 2-3 years</p>
                    <p>• Microwaves: 1-2 years</p>
                    <p>• Air conditioners: 2-5 years</p>
                    <p>• Small appliances: 1 year</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-muted/30 p-6 rounded-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Award className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-semibold">How to Claim Warranty</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">1</div>
                  <div>
                    <h3 className="font-medium">Contact Support</h3>
                    <p className="text-sm text-muted-foreground">Call +254725333337 or email info@digitalden.co.ke with your order details</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">2</div>
                  <div>
                    <h3 className="font-medium">Provide Documentation</h3>
                    <p className="text-sm text-muted-foreground">Share your receipt, order number, and describe the issue</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">3</div>
                  <div>
                    <h3 className="font-medium">Assessment</h3>
                    <p className="text-sm text-muted-foreground">Our technicians will evaluate the issue and determine coverage</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">4</div>
                  <div>
                    <h3 className="font-medium">Resolution</h3>
                    <p className="text-sm text-muted-foreground">Repair, replacement, or refund based on warranty terms</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-red-50 dark:bg-red-950/20 p-6 rounded-lg border border-red-200 dark:border-red-800">
              <h2 className="text-xl font-semibold mb-4 text-red-800 dark:text-red-300">Warranty Exclusions</h2>
              <ul className="space-y-2 text-red-700 dark:text-red-400">
                <li>• Physical damage due to accidents or misuse</li>
                <li>• Water damage (unless waterproof product)</li>
                <li>• Normal wear and tear</li>
                <li>• Damage from power surges or voltage fluctuations</li>
                <li>• Unauthorized repairs or modifications</li>
                <li>• Software issues due to user error</li>
              </ul>
            </div>

            <div className="bg-primary/10 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Extended Warranty Options</h2>
              <p className="text-muted-foreground mb-4">
                Protect your investment with our extended warranty plans. Available at the time of purchase or within 30 days.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Additional 1-2 years of coverage</li>
                <li>• Accidental damage protection</li>
                <li>• Priority repair services</li>
                <li>• Free annual maintenance</li>
              </ul>
            </div>

            <div className="text-center">
              <p className="text-muted-foreground">
                Warranty questions? Contact us at <strong>+254725333337</strong> or <strong>info@digitalden.co.ke</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default WarrantyPage;