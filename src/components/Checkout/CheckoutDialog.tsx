import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Smartphone, Building, Truck, Loader2, CheckCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { kenyaCounties } from '@/data/counties';
import { toast } from '@/hooks/use-toast';
import { Order } from '@/types';

const CheckoutDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const { state: cartState, clearCart } = useCart();
  const { user, addOrder } = useAuth();
  
  const [shippingInfo, setShippingInfo] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    county: '',
    city: '',
    address: '',
  });
  
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [mpesaPhone, setMpesaPhone] = useState('');

  const selectedCounty = kenyaCounties.find(c => c.name === shippingInfo.county);
  const deliveryFee = selectedCounty?.deliveryCost || 0;
  const freeDeliveryThreshold = 5000;
  const finalDeliveryFee = cartState.total >= freeDeliveryThreshold ? 0 : deliveryFee;
  const totalAmount = cartState.total + finalDeliveryFee;

  const handlePlaceOrder = async () => {
    if (!user) {
      toast({
        title: "Please login",
        description: "You need to be logged in to place an order.",
        variant: "destructive",
      });
      return;
    }

    if (!shippingInfo.county || !shippingInfo.city || !shippingInfo.address) {
      toast({
        title: "Missing information",
        description: "Please fill in all shipping details.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      const newOrder: Order = {
        id: `ORD-${Date.now()}`,
        userId: user.id,
        items: cartState.items,
        total: totalAmount,
        status: 'pending',
        createdAt: new Date(),
        deliveryDate: new Date(Date.now() + (selectedCounty?.deliveryDays || 2) * 24 * 60 * 60 * 1000),
      };

      addOrder(newOrder);
      clearCart();
      
      toast({
        title: "Order placed successfully! 🎉",
        description: `Your order #${newOrder.id} has been confirmed. You'll receive updates via SMS.`,
      });
      
      setCurrentStep(3);
      
      // Auto close after success
      setTimeout(() => {
        setIsOpen(false);
        setCurrentStep(1);
      }, 3000);
      
    } catch (error) {
      toast({
        title: "Order failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-4">
      <h3 className="font-semibold">Shipping Information</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={shippingInfo.name}
            onChange={(e) => setShippingInfo(prev => ({ ...prev, name: e.target.value }))}
            placeholder="John Doe"
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            value={shippingInfo.phone}
            onChange={(e) => setShippingInfo(prev => ({ ...prev, phone: e.target.value }))}
            placeholder="+254712345678"
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={shippingInfo.email}
          onChange={(e) => setShippingInfo(prev => ({ ...prev, email: e.target.value }))}
          placeholder="your@email.com"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>County</Label>
          <Select value={shippingInfo.county} onValueChange={(value) => setShippingInfo(prev => ({ ...prev, county: value }))}>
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
        <div>
          <Label htmlFor="city">City/Town</Label>
          <Input
            id="city"
            value={shippingInfo.city}
            onChange={(e) => setShippingInfo(prev => ({ ...prev, city: e.target.value }))}
            placeholder="Nairobi"
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="address">Street Address</Label>
        <Input
          id="address"
          value={shippingInfo.address}
          onChange={(e) => setShippingInfo(prev => ({ ...prev, address: e.target.value }))}
          placeholder="123 Main Street, Apt 4B"
        />
      </div>
      
      {selectedCounty && (
        <div className="p-4 bg-muted rounded-lg">
          <div className="flex justify-between items-center">
            <span>Delivery to {selectedCounty.name}</span>
            <Badge>{selectedCounty.deliveryDays} days</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Delivery fee: {finalDeliveryFee === 0 ? 'FREE' : `KSh ${finalDeliveryFee}`}
          </p>
        </div>
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <h3 className="font-semibold">Payment Method</h3>
      
      <div className="space-y-3">
        <div className={`p-4 border rounded-lg cursor-pointer ${paymentMethod === 'mpesa' ? 'border-primary bg-primary/5' : ''}`}
             onClick={() => setPaymentMethod('mpesa')}>
          <div className="flex items-center gap-3">
            <Smartphone className="h-5 w-5 text-green-600" />
            <div>
              <h4 className="font-medium">M-Pesa</h4>
              <p className="text-sm text-muted-foreground">Pay with your M-Pesa account</p>
            </div>
          </div>
        </div>
        
        <div className={`p-4 border rounded-lg cursor-pointer ${paymentMethod === 'airtel' ? 'border-primary bg-primary/5' : ''}`}
             onClick={() => setPaymentMethod('airtel')}>
          <div className="flex items-center gap-3">
            <Smartphone className="h-5 w-5 text-red-600" />
            <div>
              <h4 className="font-medium">Airtel Money</h4>
              <p className="text-sm text-muted-foreground">Pay with Airtel Money</p>
            </div>
          </div>
        </div>
        
        {selectedCounty?.cashOnDelivery && (
          <div className={`p-4 border rounded-lg cursor-pointer ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : ''}`}
               onClick={() => setPaymentMethod('cod')}>
            <div className="flex items-center gap-3">
              <Truck className="h-5 w-5 text-orange-600" />
              <div>
                <h4 className="font-medium">Cash on Delivery</h4>
                <p className="text-sm text-muted-foreground">Pay when your order arrives</p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {(paymentMethod === 'mpesa' || paymentMethod === 'airtel') && (
        <div>
          <Label htmlFor="mpesa-phone">Phone Number</Label>
          <Input
            id="mpesa-phone"
            value={mpesaPhone}
            onChange={(e) => setMpesaPhone(e.target.value)}
            placeholder="+254712345678"
          />
        </div>
      )}
      
      {/* Order Summary */}
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Order Summary</h4>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Subtotal ({cartState.itemCount} items)</span>
            <span>KSh {cartState.total.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery</span>
            <span>{finalDeliveryFee === 0 ? 'FREE' : `KSh ${finalDeliveryFee}`}</span>
          </div>
          <Separator />
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>KSh {totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="text-center space-y-4">
      <CheckCircle className="h-16 w-16 text-green-600 mx-auto" />
      <h3 className="text-xl font-semibold">Order Confirmed!</h3>
      <p className="text-muted-foreground">
        Thank you for your order. You'll receive SMS updates about your delivery.
      </p>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" size="lg" disabled={cartState.items.length === 0}>
          Checkout
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Checkout</DialogTitle>
        </DialogHeader>
        
        {/* Progress Steps */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center space-x-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? 'bg-primary text-white' : 'bg-muted'}`}>
              1
            </div>
            <div className={`w-12 h-px ${currentStep >= 2 ? 'bg-primary' : 'bg-muted'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? 'bg-primary text-white' : 'bg-muted'}`}>
              2
            </div>
            <div className={`w-12 h-px ${currentStep >= 3 ? 'bg-primary' : 'bg-muted'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 3 ? 'bg-primary text-white' : 'bg-muted'}`}>
              3
            </div>
          </div>
        </div>
        
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        
        {currentStep < 3 && (
          <div className="flex justify-between pt-6">
            {currentStep > 1 && (
              <Button variant="outline" onClick={() => setCurrentStep(currentStep - 1)}>
                Back
              </Button>
            )}
            <div className="ml-auto">
              {currentStep === 1 && (
                <Button onClick={() => setCurrentStep(2)}>
                  Continue to Payment
                </Button>
              )}
              {currentStep === 2 && (
                <Button onClick={handlePlaceOrder} disabled={isProcessing}>
                  {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Place Order - KSh {totalAmount.toLocaleString()}
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutDialog;