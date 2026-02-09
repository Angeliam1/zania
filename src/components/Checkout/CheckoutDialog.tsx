import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Smartphone, Building, Truck, Loader2, CheckCircle, AlertCircle, Bell, XCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import { useAuditLog } from '@/hooks/useAuditLog';
import { useCartStockValidation, StockValidationResult } from '@/hooks/useCartStockValidation';
import { useStockNotifications } from '@/hooks/useStockNotifications';
import { kenyaCounties } from '@/data/counties';
import { pickupLocations, PickupLocation } from '@/data/pickupLocations';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CouponInput } from './CouponInput';
import { GuestAccountCreate } from './GuestAccountCreate';
import { DeliveryMethodSelector, DeliveryMethod } from './DeliveryMethodSelector';
import { PickupLocationSelector } from './PickupLocationSelector';
import { HomeDeliveryForm } from './HomeDeliveryForm';
import { GuestContactForm } from './GuestContactForm';
import { OrderSummaryCard } from './OrderSummaryCard';
import { cn } from '@/lib/utils';

// Step indicators
const steps = [
  { id: 1, name: 'Contact', shortName: 'Contact' },
  { id: 2, name: 'Delivery', shortName: 'Delivery' },
  { id: 3, name: 'Payment', shortName: 'Pay' },
];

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
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('');
  
  // Delivery method state
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('home_delivery');
  const [selectedPickupLocation, setSelectedPickupLocation] = useState<PickupLocation | null>(null);
  
  // Contact info (minimal - just phone/email required)
  const [contactInfo, setContactInfo] = useState({
    name: '',
    phone: '',
    email: '',
  });
  
  // Home delivery address (only collected if home delivery selected)
  const [addressInfo, setAddressInfo] = useState({
    county: '',
    city: '',
    address: '',
    landmarks: '',
  });
  
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [appliedCoupon, setAppliedCoupon] = useState<{ id: string; code: string; discount: number } | null>(null);

  // Calculate delivery fee
  const selectedCounty = kenyaCounties.find(c => c.name === addressInfo.county);
  const baseDeliveryFee = deliveryMethod === 'pickup' ? 0 : (selectedCounty?.deliveryCost || 0);
  const freeDeliveryThreshold = 5000;
  const isFreeDelivery = cartState.total >= freeDeliveryThreshold || deliveryMethod === 'pickup';
  const finalDeliveryFee = isFreeDelivery ? 0 : baseDeliveryFee;
  const discountAmount = appliedCoupon?.discount || 0;
  const totalAmount = cartState.total + finalDeliveryFee - discountAmount;

  // Pre-fill from profile when dialog opens
  useEffect(() => {
    if (isOpen && user && !profile && !authLoading) {
      setIsLoadingProfile(true);
      refreshProfile().finally(() => setIsLoadingProfile(false));
    }
  }, [isOpen, user, profile, authLoading, refreshProfile]);

  useEffect(() => {
    if (isOpen) {
      const firstName = profile?.first_name || '';
      const lastName = profile?.last_name || '';
      const fullName = firstName && lastName ? `${firstName} ${lastName}`.trim() : firstName || lastName || '';
      
      setContactInfo(prev => ({
        name: fullName || prev.name,
        phone: profile?.phone || prev.phone,
        email: user?.email || prev.email,
      }));
      
      setAddressInfo(prev => ({
        county: profile?.county || prev.county,
        city: profile?.city || prev.city,
        address: profile?.address || prev.address,
        landmarks: profile?.landmarks || prev.landmarks,
      }));
      
      setValidationErrors({});
      setOrderConfirmed(false);
      setCurrentStep(1);
    }
  }, [isOpen, profile, user]);

  // Validate contact info (Step 1)
  const validateContactInfo = (): Record<string, boolean> => {
    const errors: Record<string, boolean> = {};
    
    if (!contactInfo.name.trim()) errors.name = true;
    if (!contactInfo.phone.trim()) errors.phone = true;
    
    // Validate phone format (Kenya)
    const phoneRegex = /^(\+254|0)[17]\d{8}$/;
    if (contactInfo.phone && !phoneRegex.test(contactInfo.phone.replace(/\s/g, ''))) {
      errors.phone = true;
    }
    
    // Email is optional, but if provided must be valid
    if (contactInfo.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contactInfo.email)) {
        errors.email = true;
      }
    }
    
    return errors;
  };

  // Validate delivery info (Step 2)
  const validateDeliveryInfo = (): Record<string, boolean> => {
    const errors: Record<string, boolean> = {};
    
    if (deliveryMethod === 'home_delivery') {
      if (!addressInfo.county) errors.county = true;
      if (!addressInfo.city.trim()) errors.city = true;
      if (!addressInfo.address.trim()) errors.address = true;
    } else {
      if (!selectedPickupLocation) errors.pickupLocation = true;
    }
    
    return errors;
  };

  const handleContinueToDelivery = () => {
    const errors = validateContactInfo();
    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      toast({
        title: "Please check your details",
        description: "Fill in all required contact information.",
        variant: "destructive",
      });
      return;
    }
    
    setCurrentStep(2);
  };

  const handleContinueToPayment = () => {
    const errors = validateDeliveryInfo();
    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      toast({
        title: "Please check your details",
        description: deliveryMethod === 'home_delivery' 
          ? "Fill in all required delivery address fields."
          : "Please select a pickup location.",
        variant: "destructive",
      });
      return;
    }
    
    setCurrentStep(3);
  };

  // Update user profile with shipping info
  const updateUserProfile = async () => {
    if (!user) return;

    try {
      const nameParts = contactInfo.name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      await supabase
        .from('profiles')
        .update({
          first_name: firstName,
          last_name: lastName,
          phone: contactInfo.phone,
          county: addressInfo.county,
          city: addressInfo.city,
          address: addressInfo.address,
          landmarks: addressInfo.landmarks,
        })
        .eq('id', user.id);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handlePlaceOrder = async () => {
    // Validate all steps
    const contactErrors = validateContactInfo();
    const deliveryErrors = validateDeliveryInfo();
    const allErrors = { ...contactErrors, ...deliveryErrors };
    
    if (Object.keys(allErrors).length > 0) {
      setValidationErrors(allErrors);
      if (Object.keys(contactErrors).length > 0) {
        setCurrentStep(1);
      } else {
        setCurrentStep(2);
      }
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setIsValidatingStock(true);

    try {
      // Validate stock before placing order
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
          description: `Some items are no longer available: ${problemItems.join(', ')}`,
          variant: "destructive",
        });

        await logSecurityEvent('order_blocked_stock', 'order', undefined, {
          out_of_stock: outOfStockNames,
          insufficient_stock: insufficientNames,
          total_amount: totalAmount
        });

        setIsProcessing(false);
        return;
      }

      // Update profile if logged in
      if (user) {
        await updateUserProfile();
        await refreshProfile();
      }

      // Build shipping info based on delivery method
      const shippingInfo = deliveryMethod === 'home_delivery'
        ? {
            name: contactInfo.name,
            phone: contactInfo.phone,
            email: contactInfo.email,
            delivery_method: 'home_delivery',
            county: addressInfo.county,
            city: addressInfo.city,
            address: addressInfo.address,
            landmarks: addressInfo.landmarks,
            // Location is now LOCKED - cannot be changed after order
            location_locked: true,
            location_locked_at: new Date().toISOString(),
          }
        : {
            name: contactInfo.name,
            phone: contactInfo.phone,
            email: contactInfo.email,
            delivery_method: 'pickup',
            pickup_location_id: selectedPickupLocation?.id,
            pickup_location_name: selectedPickupLocation?.name,
            pickup_location_address: selectedPickupLocation?.address,
            pickup_location_city: selectedPickupLocation?.city,
            pickup_location_county: selectedPickupLocation?.county,
            pickup_operating_hours: selectedPickupLocation?.operatingHours,
            // Location is now LOCKED
            location_locked: true,
            location_locked_at: new Date().toISOString(),
          };

      const orderData = {
        subtotal: cartState.total,
        delivery_fee: finalDeliveryFee,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        shipping_info: shippingInfo,
        items: cartState.items,
      };

      const newOrder = await createOrder(orderData);
      
      await logSecurityEvent('order_created', 'order', newOrder.id, {
        order_number: newOrder.order_number,
        total_amount: totalAmount,
        item_count: cartState.items.length,
        guest_checkout: !user,
        delivery_method: deliveryMethod,
      });

      clearCart();
      setStockValidation(null);
      setConfirmedOrderNumber(newOrder.order_number);
      setOrderConfirmed(true);
      
      toast({
        title: "Order placed successfully! 🎉",
        description: `Order #${newOrder.order_number} confirmed. ${deliveryMethod === 'pickup' ? 'We\'ll SMS you when ready for pickup.' : 'Track via SMS updates.'}`,
      });
      
    } catch (error) {
      toast({
        title: "Order failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });

      await logSecurityEvent('order_creation_failed', 'order', undefined, {
        error: error instanceof Error ? error.message : 'Unknown error',
        total_amount: totalAmount
      });
    } finally {
      setIsProcessing(false);
      setIsValidatingStock(false);
    }
  };

  const handleRemoveAndNotify = async (productId: string, productName: string) => {
    removeItem(productId);
    await subscribeToBackInStock(productId, productName);
    
    if (cartState.items.length > 1) {
      const remaining = cartState.items.filter(i => i.product.id !== productId);
      const validation = await validateCartStock(remaining);
      setStockValidation(validation.isValid ? null : validation);
    } else {
      setStockValidation(null);
    }
  };

  const clearError = (field: string) => {
    setValidationErrors(prev => ({ ...prev, [field]: false }));
  };

  // Step 1: Contact Details
  const renderStep1 = () => (
    <div className="space-y-6">
      {/* Guest checkout notice */}
      {!user && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
          <ShoppingBag className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <p className="font-medium text-sm">Quick Guest Checkout</p>
            <p className="text-sm text-muted-foreground">
              No account needed! Just your phone number to receive order updates.
            </p>
          </div>
        </div>
      )}
      
      {/* Profile loading */}
      {(isLoadingProfile || (user && authLoading)) && (
        <div className="bg-muted/50 border rounded-lg p-3 flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading your saved details...</p>
        </div>
      )}
      
      {user && profile && !isLoadingProfile && (
        <div className="bg-accent/30 border border-accent rounded-lg p-3">
          <p className="text-sm">✓ Details pre-filled from your profile</p>
        </div>
      )}
      
      {/* Validation error summary */}
      {Object.keys(validationErrors).length > 0 && currentStep === 1 && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
          <p className="text-sm text-destructive">Please fill in all required fields correctly.</p>
        </div>
      )}
      
      <GuestContactForm
        name={contactInfo.name}
        phone={contactInfo.phone}
        email={contactInfo.email}
        onChange={(field, value) => setContactInfo(prev => ({ ...prev, [field]: value }))}
        errors={validationErrors}
        clearError={clearError}
      />
    </div>
  );

  // Step 2: Delivery Method & Location
  const renderStep2 = () => (
    <div className="space-y-6">
      <DeliveryMethodSelector
        value={deliveryMethod}
        onChange={setDeliveryMethod}
        deliveryFee={baseDeliveryFee}
        isFreeDelivery={isFreeDelivery && deliveryMethod === 'home_delivery'}
      />
      
      <Separator />
      
      {deliveryMethod === 'home_delivery' ? (
        <HomeDeliveryForm
          county={addressInfo.county}
          city={addressInfo.city}
          address={addressInfo.address}
          landmarks={addressInfo.landmarks}
          onChange={(field, value) => setAddressInfo(prev => ({ ...prev, [field]: value }))}
          errors={validationErrors}
          clearError={clearError}
        />
      ) : (
        <PickupLocationSelector
          selectedLocationId={selectedPickupLocation?.id || ''}
          onSelect={setSelectedPickupLocation}
          hasError={validationErrors.pickupLocation}
        />
      )}
    </div>
  );

  // Step 3: Payment & Confirmation
  const renderStep3 = () => (
    <div className="space-y-6">
      {/* Stock validation warning */}
      {stockValidation && !stockValidation.isValid && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 space-y-3">
          <div className="flex items-start gap-2">
            <XCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-destructive">Stock Issues Detected</p>
              <p className="text-sm text-destructive/80">
                Some items are no longer available. Remove them to continue.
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
                Notify Me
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
      
      {/* Order Summary with locked location */}
      <OrderSummaryCard
        items={cartState.items}
        subtotal={cartState.total}
        deliveryFee={finalDeliveryFee}
        isFreeDelivery={isFreeDelivery}
        discountAmount={discountAmount}
        total={totalAmount}
        deliveryMethod={deliveryMethod}
        shippingInfo={deliveryMethod === 'home_delivery' ? {
          name: contactInfo.name,
          phone: contactInfo.phone,
          county: addressInfo.county,
          city: addressInfo.city,
          address: addressInfo.address,
          landmarks: addressInfo.landmarks,
        } : undefined}
        pickupLocation={selectedPickupLocation}
        isLocationLocked={false}
        onEditLocation={() => setCurrentStep(2)}
      />
      
      <Separator />
      
      {/* Payment Methods */}
      <div className="space-y-3">
        <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
          Payment Method
        </h4>
        
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'mpesa', icon: Smartphone, name: 'M-Pesa', desc: 'Mobile Money' },
            { id: 'card', icon: CreditCard, name: 'Card', desc: 'Visa/Mastercard' },
            { id: 'bank', icon: Building, name: 'Bank', desc: 'Bank Transfer' },
            { id: 'cod', icon: Truck, name: 'Cash', desc: 'Pay on Delivery' },
          ].map(({ id, icon: Icon, name, desc }) => (
            <button
              key={id}
              type="button"
              onClick={() => setPaymentMethod(id)}
              className={cn(
                "flex items-center gap-3 p-3 border rounded-lg transition-all text-left",
                paymentMethod === id 
                  ? "border-primary bg-primary/5" 
                  : "hover:border-muted-foreground"
              )}
            >
              <Icon className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium text-sm">{name}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Coupon */}
      <div className="border-t pt-4">
        <h4 className="font-medium text-sm mb-3">Promo Code</h4>
        <CouponInput
          orderTotal={cartState.total}
          appliedCoupon={appliedCoupon}
          onApply={(discount, couponId) => setAppliedCoupon({ id: couponId, code: 'APPLIED', discount })}
          onRemove={() => setAppliedCoupon(null)}
        />
      </div>
    </div>
  );

  // Order Success
  const renderSuccess = () => (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
          <CheckCircle className="h-10 w-10 text-primary" />
        </div>
        <h3 className="text-xl font-semibold">Order Confirmed!</h3>
        <p className="text-muted-foreground">
          Order <span className="font-mono font-medium">#{confirmedOrderNumber}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          {deliveryMethod === 'pickup' 
            ? "We'll SMS you when your order is ready for pickup."
            : "You'll receive SMS updates about your delivery."
          }
        </p>
      </div>
      
      {/* Location is now LOCKED notice */}
      <div className="bg-muted/50 border rounded-lg p-4 text-center">
        <p className="text-sm font-medium flex items-center justify-center gap-2">
          <Badge variant="secondary">
            <span className="mr-1">🔒</span> Location Locked
          </Badge>
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Delivery location is now locked for logistics processing.
        </p>
      </div>
      
      {/* Guest Account Creation */}
      {!user && contactInfo.email && (
        <GuestAccountCreate
          email={contactInfo.email}
          name={contactInfo.name}
          phone={contactInfo.phone}
          address={addressInfo.address}
          county={addressInfo.county}
          city={addressInfo.city}
          landmarks={addressInfo.landmarks}
        />
      )}
      
      <Button 
        className="w-full" 
        onClick={() => {
          setIsOpen(false);
          setOrderConfirmed(false);
          setCurrentStep(1);
        }}
      >
        Continue Shopping
      </Button>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" size="lg" disabled={cartState.items.length === 0}>
          Checkout
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {orderConfirmed ? 'Order Complete' : 'Checkout'}
          </DialogTitle>
        </DialogHeader>
        
        {/* Step indicator */}
        {!orderConfirmed && (
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <button
                  onClick={() => step.id < currentStep && setCurrentStep(step.id)}
                  disabled={step.id > currentStep}
                  className={cn(
                    "flex items-center gap-2 text-sm transition-colors",
                    step.id === currentStep && "text-primary font-medium",
                    step.id < currentStep && "text-primary/70 hover:text-primary cursor-pointer",
                    step.id > currentStep && "text-muted-foreground cursor-not-allowed"
                  )}
                >
                  <span className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                    step.id === currentStep && "bg-primary text-primary-foreground",
                    step.id < currentStep && "bg-primary/20 text-primary",
                    step.id > currentStep && "bg-muted text-muted-foreground"
                  )}>
                    {step.id < currentStep ? '✓' : step.id}
                  </span>
                  <span className="hidden sm:inline">{step.name}</span>
                  <span className="sm:hidden">{step.shortName}</span>
                </button>
                {index < steps.length - 1 && (
                  <div className={cn(
                    "flex-1 h-0.5 mx-2",
                    step.id < currentStep ? "bg-primary/50" : "bg-muted"
                  )} />
                )}
              </React.Fragment>
            ))}
          </div>
        )}
        
        {orderConfirmed ? renderSuccess() : (
          <>
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            
            {/* Navigation buttons */}
            <div className="flex justify-between pt-6 border-t">
              {currentStep > 1 && (
                <Button variant="outline" onClick={() => setCurrentStep(currentStep - 1)}>
                  Back
                </Button>
              )}
              <div className="ml-auto">
                {currentStep === 1 && (
                  <Button onClick={handleContinueToDelivery}>
                    Continue
                  </Button>
                )}
                {currentStep === 2 && (
                  <Button onClick={handleContinueToPayment}>
                    Continue to Payment
                  </Button>
                )}
                {currentStep === 3 && (
                  <Button 
                    onClick={handlePlaceOrder} 
                    disabled={isProcessing || (stockValidation && !stockValidation.isValid)}
                    className="min-w-[180px]"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      `Pay KSh ${totalAmount.toLocaleString()}`
                    )}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutDialog;
