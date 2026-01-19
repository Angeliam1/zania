import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Smartphone, Building, Truck, Loader2, CheckCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import { useAuditLog } from '@/hooks/useAuditLog';
import { kenyaCounties } from '@/data/counties';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CouponInput } from './CouponInput';

const CheckoutDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const { state: cartState, clearCart } = useCart();
  const { user, profile, refreshProfile } = useAuth();
  const { createOrder } = useOrders();
  const { logSecurityEvent } = useAuditLog();
  
  const [shippingInfo, setShippingInfo] = useState({
    name: '',
    email: '',
    phone: '',
    county: '',
    city: '',
    address: '',
    landmarks: '',
  });
  
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [appliedCoupon, setAppliedCoupon] = useState<{ id: string; code: string; discount: number } | null>(null);

  // Sync shipping info when dialog opens or profile changes
  useEffect(() => {
    if (isOpen) {
      const firstName = profile?.first_name || '';
      const lastName = profile?.last_name || '';
      const fullName = firstName && lastName ? `${firstName} ${lastName}`.trim() : firstName || lastName || '';
      
      setShippingInfo(prev => ({
        name: fullName || prev.name,
        email: user?.email || prev.email,
        phone: profile?.phone || prev.phone,
        county: profile?.county || prev.county,
        city: profile?.city || prev.city,
        address: profile?.address || prev.address,
        landmarks: profile?.landmarks || prev.landmarks,
      }));
    }
  }, [isOpen, profile, user]);

  const selectedCounty = kenyaCounties.find(c => c.name === shippingInfo.county);
  const deliveryFee = selectedCounty?.deliveryCost || 0;
  const freeDeliveryThreshold = 5000;
  const finalDeliveryFee = cartState.total >= freeDeliveryThreshold ? 0 : deliveryFee;
  const discountAmount = appliedCoupon?.discount || 0;
  const totalAmount = cartState.total + finalDeliveryFee - discountAmount;

  // Function to update user profile with new shipping info
  const updateUserProfile = async () => {
    if (!user) return;

    try {
      const nameParts = shippingInfo.name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: firstName,
          last_name: lastName,
          phone: shippingInfo.phone,
          county: shippingInfo.county,
          city: shippingInfo.city,
          address: shippingInfo.address,
          landmarks: shippingInfo.landmarks,
        })
        .eq('id', user.id);

      if (error) {
        console.error('Error updating profile:', error);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handlePlaceOrder = async () => {
    // Validate shipping information
    if (!shippingInfo.name || !shippingInfo.phone || !shippingInfo.email || 
        !shippingInfo.county || !shippingInfo.city || !shippingInfo.address) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required shipping information.",
        variant: "destructive",
      });
      return;
    }

    // Validate phone number format (basic Kenya format)
    const phoneRegex = /^(\+254|0)[17]\d{8}$/;
    if (!phoneRegex.test(shippingInfo.phone)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid Kenyan phone number.",
        variant: "destructive",
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(shippingInfo.email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Update user profile with any changes made during checkout
      if (user) {
        await updateUserProfile();
        await refreshProfile(); // Refresh the profile in context
      }

      const orderData = {
        subtotal: cartState.total,
        delivery_fee: finalDeliveryFee,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        shipping_info: {
          ...shippingInfo,
          phone: shippingInfo.phone
        },
        items: cartState.items,
      };

      const newOrder = await createOrder(orderData);
      
      // Log security event
      await logSecurityEvent('order_created', 'order', newOrder.id, {
        order_number: newOrder.order_number,
        total_amount: totalAmount,
        item_count: cartState.items.length,
        guest_checkout: !user
      });

      clearCart();
      
      toast({
        title: "Order placed successfully! 🎉",
        description: `Your order #${newOrder.order_number} has been confirmed.`,
      });
      
      setCurrentStep(3);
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

      // Log failed order attempt
      await logSecurityEvent('order_creation_failed', 'order', undefined, {
        error: error instanceof Error ? error.message : 'Unknown error',
        total_amount: totalAmount
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Shipping Information</h3>
        {!user && (
          <Badge variant="secondary" className="text-xs">
            Guest Checkout
          </Badge>
        )}
      </div>
      {user && profile && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <p className="text-sm text-green-700">
            ✓ Your delivery details have been pre-filled from your profile
          </p>
        </div>
      )}
      {!user && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-sm text-blue-700">
            💡 Checkout as guest - no account required! Track your order via SMS.
          </p>
        </div>
      )}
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
      
      <div>
        <Label htmlFor="landmarks">Nearest Landmarks (Optional)</Label>
        <Input
          id="landmarks"
          value={shippingInfo.landmarks}
          onChange={(e) => setShippingInfo(prev => ({ ...prev, landmarks: e.target.value }))}
          placeholder="Near Naivas Supermarket, opposite KCB Bank"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <h3 className="font-semibold">Payment Method & Order Summary</h3>
      <div className="space-y-3">
        <div className={`p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'mpesa' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground'}`}
             onClick={() => setPaymentMethod('mpesa')}>
          <div className="flex items-center gap-3">
            <Smartphone className="h-5 w-5 text-green-600" />
            <div>
              <h4 className="font-medium">M-Pesa</h4>
              <p className="text-sm text-muted-foreground">Pay with your M-Pesa mobile money</p>
            </div>
          </div>
        </div>
        
        <div className={`p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground'}`}
             onClick={() => setPaymentMethod('card')}>
          <div className="flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-blue-600" />
            <div>
              <h4 className="font-medium">Credit/Debit Card</h4>
              <p className="text-sm text-muted-foreground">Visa, Mastercard, American Express</p>
            </div>
          </div>
        </div>
        
        <div className={`p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'bank' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground'}`}
             onClick={() => setPaymentMethod('bank')}>
          <div className="flex items-center gap-3">
            <Building className="h-5 w-5 text-purple-600" />
            <div>
              <h4 className="font-medium">Bank Transfer</h4>
              <p className="text-sm text-muted-foreground">Direct bank payment</p>
            </div>
          </div>
        </div>
        
        <div className={`p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground'}`}
             onClick={() => setPaymentMethod('cod')}>
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-orange-600" />
            <div>
              <h4 className="font-medium">Cash on Delivery</h4>
              <p className="text-sm text-muted-foreground">Pay when you receive your order</p>
            </div>
          </div>
        </div>
      </div>

      {/* Coupon Code Input */}
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Promo Code</h4>
        <CouponInput
          orderTotal={cartState.total}
          appliedCoupon={appliedCoupon}
          onApply={(discount, couponId) => setAppliedCoupon({ id: couponId, code: 'APPLIED', discount })}
          onRemove={() => setAppliedCoupon(null)}
        />
      </div>
      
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
          {discountAmount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span>
              <span>-KSh {discountAmount.toLocaleString()}</span>
            </div>
          )}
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