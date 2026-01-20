import React from 'react';
import Header from '@/components/Header';
import PublicOrderTracker from '@/components/Orders/PublicOrderTracker';
import OrderTrackingSystem from '@/components/Orders/OrderTrackingSystem';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';
import Footer from '@/components/Footer';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Package, User } from 'lucide-react';

const OrderTrackingPage = () => {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2 font-heading">
            {t('orders.track')}
          </h1>
          <p className="text-muted-foreground">
            Track your orders and get real-time updates on delivery status
          </p>
        </div>
        
        {user ? (
          <Tabs defaultValue="my-orders" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
              <TabsTrigger value="my-orders" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                My Orders
              </TabsTrigger>
              <TabsTrigger value="track" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                Track by Number
              </TabsTrigger>
            </TabsList>
            <TabsContent value="my-orders">
              <OrderTrackingSystem />
            </TabsContent>
            <TabsContent value="track">
              <PublicOrderTracker />
            </TabsContent>
          </Tabs>
        ) : (
          <PublicOrderTracker />
        )}
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default OrderTrackingPage;