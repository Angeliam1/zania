import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Smartphone, Building, Truck, Loader2, CheckCircle, AlertCircle, Bell, XCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import { useAuditLog } from '@/hooks/useAuditLog';
import { useCartStockValidation, StockValidationResult } from '@/hooks/useCartStockValidation';
import { useStockNotifications } from '@/hooks/useStockNotifications';
import { kenyaCounties } from '@/data/counties';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CouponInput } from './CouponInput';
import { GuestAccountCreate } from './GuestAccountCreate';
import { cn } from '@/lib/utils';

const CheckoutDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [validationErrors, setValidationErrors] = useState<Record<string, boolean>>({});
  const { state: cartState, clearCart, removeItem } = useCart();
  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const { createOrder } = useOrders();
  const { logSecurityEvent } = useAuditLog();
  const { validateCartStock } = useCartStockValidation();
  const { subscribeToBackInStock } = useStockNotifications();
  const [stockValidation, setStockValidation] = useState<StockValidationResult | null>(null);
  const [isValidatingStock, setIsValidatingStock] = useState(false);
  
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
    if (isOpen && user && !profile && !authLoading) {
      // Profile not loaded yet, fetch it
      setIsLoadingProfile(true);
      refreshProfile().finally(() => setIsLoadingProfile(false));
    }
  }, [isOpen, user, profile, authLoading, refreshProfile]);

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
      
      // Clear validation errors when dialog opens
      setValidationErrors({});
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

  // Validate form and return errors
  const validateForm = (): Record<string, boolean> => {
    const errors: Record<string, boolean> = {};
    
    if (!shippingInfo.name.trim()) errors.name = true;
    if (!shippingInfo.phone.trim()) errors.phone = true;
    if (!shippingInfo.email.trim()) errors.email = true;
    if (!shippingInfo.county) errors.county = true;
    if (!shippingInfo.city.trim()) errors.city = true;
    if (!shippingInfo.address.trim()) errors.address = true;
    
    // Validate phone format
    const phoneRegex = /^(\+254|0)[17]\d{8}$/;
    if (shippingInfo.phone && !phoneRegex.test(shippingInfo.phone)) {
      errors.phone = true;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (shippingInfo.email && !emailRegex.test(shippingInfo.email)) {
      errors.email = true;
    }
    
    return errors;
  };

  const handleContinueToPayment = () => {
    const errors = validateForm();
    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields correctly.",
        variant: "destructive",
      });
      return;
    }
    
    setCurrentStep(2);
  };

  const handlePlaceOrder = async () => {
    // Final validation
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setCurrentStep(1);
      toast({
        title: "Missing Information",
        description: "Please fill in all required shipping information.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setIsValidatingStock(true);

    try {
      // CRITICAL: Validate stock before placing order
      const validation = await validateCartStock(cartState.items);
      setStockValidation(validation);
      setIsValidatingStock(false);

      if (!validation.isValid) {
        const outOfStockNames = validation.outOfStockItems.map(i => i.item.product.name);
        const insufficientNames = validation.insufficientStockItems.map(
          i => `${i.item.product.name} (only ${i.currentStock} available)`
        );
        
        const problemItems = [...outOfStockNames, ...insufficientNames];
        
        toast({
          title: "Stock Issue Detected",
          description: `Some items are no longer available: ${problemItems.join(', ')}. Please update your cart.`,
          variant: "destructive",
        });

        // Log failed order attempt due to stock
        await logSecurityEvent('order_blocked_stock', 'order', undefined, {
          out_of_stock: outOfStockNames,
          insufficient_stock: insufficientNames,
          total_amount: totalAmount
        });

        setIsProcessing(false);
        return;
      }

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
      setStockValidation(null);
      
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
      setIsValidatingStock(false);
    }
  };

  // Handle removing out-of-stock item and subscribing to notifications
  const handleRemoveAndNotify = async (productId: string, productName: string) => {
    removeItem(productId);
    await subscribeToBackInStock(productId, productName);
    
    // Revalidate remaining items
    if (cartState.items.length > 1) {
      const remaining = cartState.items.filter(i => i.product.id !== productId);
      const validation = await validateCartStock(remaining);
      setStockValidation(validation.isValid ? null : validation);
    } else {
      setStockValidation(null);
    }
  };

  const getInputClassName = (field: string) => {
    return cn(
      validationErrors[field] && "border-destructive ring-1 ring-destructive focus-visible:ring-destructive"
    );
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
      
      {/* Loading indicator for profile */}
      {(isLoadingProfile || (user && authLoading)) && (
        <div className="bg-muted/50 border border-border rounded-lg p-3 flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Loading your saved details...
          </p>
        </div>
      )}
      
      {user && profile && !isLoadingProfile && !authLoading && (
        <div className="bg-accent/30 border border-accent rounded-lg p-3">
          <p className="text-sm text-accent-foreground">
            ✓ Your delivery details have been pre-filled from your profile
          </p>
        </div>
      )}
      
      {!user && (
        <div className="bg-muted/50 border border-border rounded-lg p-3">
          <p className="text-sm text-muted-foreground">
            💡 Checkout as guest - no account required! Track your order via SMS.
          </p>
        </div>
      )}
      
      {/* Validation error summary */}
      {Object.keys(validationErrors).length > 0 && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
          <p className="text-sm text-destructive">
            Please fill in all highlighted required fields correctly.
          </p>
        </div>
      )}
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name" className={cn(validationErrors.name && "text-destructive")}>
            Full Name *
          </Label>
          <Input
            id="name"
            value={shippingInfo.name}
            onChange={(e) => {
              setShippingInfo(prev => ({ ...prev, name: e.target.value }));
              if (validationErrors.name) setValidationErrors(prev => ({ ...prev, name: false }));
            }}
            placeholder="John Doe"
            className={getInputClassName('name')}
          />
        </div>
        <div>
          <Label htmlFor="phone" className={cn(validationErrors.phone && "text-destructive")}>
            Phone Number *
          </Label>
          <Input
            id="phone"
            value={shippingInfo.phone}
            onChange={(e) => {
              setShippingInfo(prev => ({ ...prev, phone: e.target.value }));
              if (validationErrors.phone) setValidationErrors(prev => ({ ...prev, phone: false }));
            }}
            placeholder="+254712345678"
            className={getInputClassName('phone')}
          />
          {validationErrors.phone && shippingInfo.phone && (
            <p className="text-xs text-destructive mt-1">Enter a valid Kenyan phone number</p>
          )}
        </div>
      </div>
      
      <div>
        <Label htmlFor="email" className={cn(validationErrors.email && "text-destructive")}>
          Email *
        </Label>
        <Input
          id="email"
          type="email"
          value={shippingInfo.email}
          onChange={(e) => {
            setShippingInfo(prev => ({ ...prev, email: e.target.value }));
            if (validationErrors.email) setValidationErrors(prev => ({ ...prev, email: false }));
          }}
          placeholder="your@email.com"
          className={getInputClassName('email')}
        />
        {validationErrors.email && shippingInfo.email && (
          <p className="text-xs text-destructive mt-1">Enter a valid email address</p>
        )}
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className={cn(validationErrors.county && "text-destructive")}>County *</Label>
          <Select 
            value={shippingInfo.county} 
            onValueChange={(value) => {
              setShippingInfo(prev => ({ ...prev, county: value }));
              if (validationErrors.county) setValidationErrors(prev => ({ ...prev, county: false }));
            }}
          >
            <SelectTrigger className={getInputClassName('county')}>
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
          <Label htmlFor="city" className={cn(validationErrors.city && "text-destructive")}>
            City/Town *
          </Label>
          <Input
            id="city"
            value={shippingInfo.city}
            onChange={(e) => {
              setShippingInfo(prev => ({ ...prev, city: e.target.value }));
              if (validationErrors.city) setValidationErrors(prev => ({ ...prev, city: false }));
            }}
            placeholder="Nairobi"
            className={getInputClassName('city')}
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="address" className={cn(validationErrors.address && "text-destructive")}>
          Street Address *
        </Label>
        <Input
          id="address"
          value={shippingInfo.address}
          onChange={(e) => {
            setShippingInfo(prev => ({ ...prev, address: e.target.value }));
            if (validationErrors.address) setValidationErrors(prev => ({ ...prev, address: false }));
          }}
          placeholder="123 Main Street, Apt 4B"
          className={getInputClassName('address')}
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
      
      {/* Stock validation warning */}
      {stockValidation && !stockValidation.isValid && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 space-y-3">
          <div className="flex items-start gap-2">
            <XCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-destructive">Stock Issues Detected</p>
              <p className="text-sm text-destructive/80">
                Some items in your cart are no longer available. Remove them to continue.
              </p>
            </div>
          </div>
          
          {stockValidation.outOfStockItems.map(({ item }) => (
            <div key={item.product.id} className="flex items-center justify-between bg-background/50 rounded-md p-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{item.product.name}</span>
                <Badge variant="destructive" className="text-xs">Out of Stock</Badge>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleRemoveAndNotify(item.product.id, item.product.name)}
                className="text-xs h-7"
              >
                <Bell className="h-3 w-3 mr-1" />
                Remove & Notify Me
              </Button>
            </div>
          ))}
          
          {stockValidation.insufficientStockItems.map(({ item, currentStock }) => (
            <div key={item.product.id} className="flex items-center justify-between bg-background/50 rounded-md p-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{item.product.name}</span>
                <Badge variant="secondary" className="text-xs">Only {currentStock} left</Badge>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => removeItem(item.product.id)}
                className="text-xs h-7"
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
      <div className="space-y-3">
        <div className={`p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'mpesa' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground'}`}
             onClick={() => setPaymentMethod('mpesa')}>
          <div className="flex items-center gap-3">
            <Smartphone className="h-5 w-5 text-primary" />
            <div>
              <h4 className="font-medium">M-Pesa</h4>
              <p className="text-sm text-muted-foreground">Pay with your M-Pesa mobile money</p>
            </div>
          </div>
        </div>
        
        <div className={`p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground'}`}
             onClick={() => setPaymentMethod('card')}>
          <div className="flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-primary" />
            <div>
              <h4 className="font-medium">Credit/Debit Card</h4>
              <p className="text-sm text-muted-foreground">Visa, Mastercard, American Express</p>
            </div>
          </div>
        </div>
        
        <div className={`p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'bank' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground'}`}
             onClick={() => setPaymentMethod('bank')}>
          <div className="flex items-center gap-3">
            <Building className="h-5 w-5 text-primary" />
            <div>
              <h4 className="font-medium">Bank Transfer</h4>
              <p className="text-sm text-muted-foreground">Direct bank payment</p>
            </div>
          </div>
        </div>
        
        <div className={`p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground'}`}
             onClick={() => setPaymentMethod('cod')}>
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-primary" />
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
            <div className="flex justify-between text-primary">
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
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <CheckCircle className="h-16 w-16 text-primary mx-auto" />
        <h3 className="text-xl font-semibold">Order Confirmed!</h3>
        <p className="text-muted-foreground">
          Thank you for your order. You'll receive SMS updates about your delivery.
        </p>
      </div>
      
      {/* Guest Account Creation Option */}
      {!user && shippingInfo.email && (
        <GuestAccountCreate
          email={shippingInfo.email}
          name={shippingInfo.name}
          phone={shippingInfo.phone}
          address={shippingInfo.address}
          county={shippingInfo.county}
          city={shippingInfo.city}
          landmarks={shippingInfo.landmarks}
        />
      )}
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
                <Button onClick={handleContinueToPayment}>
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