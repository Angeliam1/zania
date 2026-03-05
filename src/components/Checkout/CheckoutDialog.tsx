import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Smartphone, Building, Truck, Loader2, CheckCircle, AlertCircle, Bell, XCircle, ShoppingBag, Lock, LogIn, MapPin } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import { useAuditLog } from '@/hooks/useAuditLog';
import { useCartStockValidation, StockValidationResult } from '@/hooks/useCartStockValidation';
import { useStockNotifications } from '@/hooks/useStockNotifications';
import { useSavedAddresses } from '@/hooks/useSavedAddresses';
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
import { useNavigate } from 'react-router-dom';

const steps = [
  { id: 1, name: 'Address', shortName: 'Address', icon: '📍' },
  { id: 2, name: 'Review', shortName: 'Review', icon: '📋' },
  { id: 3, name: 'Payment', shortName: 'Pay', icon: '💳' },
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
  const { addresses: savedAddresses, getDefaultAddress } = useSavedAddresses();
  const navigate = useNavigate();
  const [stockValidation, setStockValidation] = useState<StockValidationResult | null>(null);
  const [isValidatingStock, setIsValidatingStock] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('');
  const [showGuestPrompt, setShowGuestPrompt] = useState(true);
  const [isGuestCheckout, setIsGuestCheckout] = useState(false);
  
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('home_delivery');
  const [selectedPickupLocation, setSelectedPickupLocation] = useState<PickupLocation | null>(null);
  
  const [contactInfo, setContactInfo] = useState({
    name: '',
    phone: '',
    email: '',
  });
  
  const [addressInfo, setAddressInfo] = useState({
    county: '',
    city: '',
    address: '',
    landmarks: '',
  });
  
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [appliedCoupon, setAppliedCoupon] = useState<{ id: string; code: string; discount: number } | null>(null);

  const baseDeliveryFee = 0;
  const isFreeDelivery = true;
  const finalDeliveryFee = 0;
  const discountAmount = appliedCoupon?.discount || 0;
  const totalAmount = cartState.total - discountAmount;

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
      
      // Auto-fill from default saved address or profile
      const defaultAddr = getDefaultAddress();
      if (defaultAddr) {
        setAddressInfo({
          county: defaultAddr.county,
          city: defaultAddr.city,
          address: defaultAddr.address,
          landmarks: defaultAddr.landmarks || '',
        });
        if (!contactInfo.name && defaultAddr.full_name) {
          setContactInfo(prev => ({ ...prev, name: defaultAddr.full_name }));
        }
      } else {
        setAddressInfo(prev => ({
          county: profile?.county || prev.county,
          city: profile?.city || prev.city,
          address: profile?.address || prev.address,
          landmarks: profile?.landmarks || prev.landmarks,
        }));
      }
      
      setValidationErrors({});
      setOrderConfirmed(false);
      setCurrentStep(1);
      setShowGuestPrompt(true);
    }
  }, [isOpen, profile, user]);

  const validateContactInfo = (): Record<string, boolean> => {
    const errors: Record<string, boolean> = {};
    if (!contactInfo.name.trim()) errors.name = true;
    if (!contactInfo.phone.trim()) errors.phone = true;
    const phoneRegex = /^(\+254|0)[17]\d{8}$/;
    if (contactInfo.phone && !phoneRegex.test(contactInfo.phone.replace(/\s/g, ''))) {
      errors.phone = true;
    }
    if (contactInfo.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contactInfo.email)) errors.email = true;
    }
    return errors;
  };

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
      toast({ title: "Please check your details", description: "Fill in all required contact information.", variant: "destructive" });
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
        description: deliveryMethod === 'home_delivery' ? "Fill in all required delivery address fields." : "Please select a pickup location.",
        variant: "destructive",
      });
      return;
    }
    setCurrentStep(3);
  };

  const updateUserProfile = async () => {
    if (!user) return;
    try {
      const nameParts = contactInfo.name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      await supabase.from('profiles').update({
        first_name: firstName, last_name: lastName, phone: contactInfo.phone,
        county: addressInfo.county, city: addressInfo.city, address: addressInfo.address, landmarks: addressInfo.landmarks,
      }).eq('id', user.id);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handlePlaceOrder = async () => {
    const contactErrors = validateContactInfo();
    const deliveryErrors = validateDeliveryInfo();
    const allErrors = { ...contactErrors, ...deliveryErrors };
    
    if (Object.keys(allErrors).length > 0) {
      setValidationErrors(allErrors);
      if (Object.keys(contactErrors).length > 0) setCurrentStep(1);
      else setCurrentStep(2);
      toast({ title: "Missing Information", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }

    setIsProcessing(true);
    setIsValidatingStock(true);

    try {
      const validation = await validateCartStock(cartState.items);
      setStockValidation(validation);
      setIsValidatingStock(false);

      if (!validation.isValid) {
        const outOfStockNames = validation.outOfStockItems.map(i => i.item.product.name);
        const insufficientNames = validation.insufficientStockItems.map(i => `${i.item.product.name} (only ${i.currentStock} available)`);
        const problemItems = [...outOfStockNames, ...insufficientNames];
        toast({ title: "Stock Issue Detected", description: `Some items are no longer available: ${problemItems.join(', ')}`, variant: "destructive" });
        await logSecurityEvent('order_blocked_stock', 'order', undefined, { out_of_stock: outOfStockNames, insufficient_stock: insufficientNames, total_amount: totalAmount });
        setIsProcessing(false);
        return;
      }

      // For guest users, create anonymous session so we can insert the order
      let orderUserId = user?.id;
      let guestOrder = false;
      if (!user) {
        const { data: anonData, error: anonError } = await supabase.auth.signInAnonymously();
        if (anonError || !anonData.user) {
          throw new Error('Unable to process guest checkout. Please try again.');
        }
        orderUserId = anonData.user.id;
        guestOrder = true;
      }

      if (user) {
        await updateUserProfile();
        await refreshProfile();
      }

      const shippingInfo = deliveryMethod === 'home_delivery'
        ? { name: contactInfo.name, phone: contactInfo.phone, email: contactInfo.email, delivery_method: 'home_delivery', county: addressInfo.county, city: addressInfo.city, address: addressInfo.address, landmarks: addressInfo.landmarks, location_locked: true, location_locked_at: new Date().toISOString() }
        : { name: contactInfo.name, phone: contactInfo.phone, email: contactInfo.email, delivery_method: 'pickup', pickup_location_id: selectedPickupLocation?.id, pickup_location_name: selectedPickupLocation?.name, pickup_location_address: selectedPickupLocation?.address, pickup_location_city: selectedPickupLocation?.city, pickup_location_county: selectedPickupLocation?.county, pickup_operating_hours: selectedPickupLocation?.operatingHours, location_locked: true, location_locked_at: new Date().toISOString() };

      const orderData = { subtotal: cartState.total, delivery_fee: finalDeliveryFee, total_amount: totalAmount, payment_method: paymentMethod, shipping_info: shippingInfo, items: cartState.items };
      const newOrder = await createOrder(orderData, orderUserId);
      
      await logSecurityEvent('order_created', 'order', newOrder.id, { order_number: newOrder.order_number, total_amount: totalAmount, item_count: cartState.items.length, guest_checkout: !user, delivery_method: deliveryMethod });

      clearCart();
      setStockValidation(null);
      setConfirmedOrderNumber(newOrder.order_number);
      setIsGuestCheckout(guestOrder);
      setOrderConfirmed(true);
      
      toast({ title: "Order placed successfully! 🎉", description: `Order #${newOrder.order_number} confirmed.` });
      
    } catch (error) {
      console.error('Checkout order error:', error);
      toast({ title: "Order failed", description: error instanceof Error ? error.message : "Something went wrong.", variant: "destructive" });
      await logSecurityEvent('order_creation_failed', 'order', undefined, { error: error instanceof Error ? error.message : 'Unknown error', total_amount: totalAmount });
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

  const handleSelectSavedAddress = (addr: any) => {
    setContactInfo(prev => ({ ...prev, name: addr.full_name || prev.name, phone: addr.phone || prev.phone }));
    setAddressInfo({ county: addr.county, city: addr.city, address: addr.address, landmarks: addr.landmarks || '' });
  };

  const renderStep1 = () => (
    <div className="space-y-5">
      {/* Optional login prompt for guests */}
      {(!user || user?.is_anonymous) && showGuestPrompt && (
        <div className="bg-muted/30 border rounded-2xl p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <LogIn className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-bold text-sm">Have an account?</p>
                <p className="text-xs text-muted-foreground mt-0.5">Sign in for faster checkout with saved addresses</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="default" onClick={() => { setIsOpen(false); navigate('/auth'); }}>
              <LogIn className="h-3.5 w-3.5 mr-1" /> Sign In
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowGuestPrompt(false)}>
              Continue as Guest
            </Button>
          </div>
        </div>
      )}
      
      {(isLoadingProfile || (user && authLoading)) && (
        <div className="bg-muted/30 rounded-xl p-3 flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground">Loading your saved details...</p>
        </div>
      )}
      
      {user && profile && !isLoadingProfile && (
        <div className="bg-primary/5 border border-primary/10 rounded-xl p-3">
          <p className="text-xs font-medium text-primary flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5" />
            Details pre-filled from your profile
          </p>
        </div>
      )}

      {/* Saved addresses selector */}
      {user && savedAddresses.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Saved Addresses</p>
          <div className="grid gap-2">
            {savedAddresses.slice(0, 3).map(addr => (
              <button
                key={addr.id}
                type="button"
                onClick={() => handleSelectSavedAddress(addr)}
                className={cn(
                  "flex items-start gap-3 p-3 border rounded-xl text-left transition-all",
                  addressInfo.address === addr.address && addressInfo.county === addr.county
                    ? "border-primary bg-primary/5"
                    : "hover:border-primary/30"
                )}
              >
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold">{addr.label} {addr.is_default && <Badge variant="secondary" className="text-[8px] ml-1">Default</Badge>}</p>
                  <p className="text-xs text-muted-foreground">{addr.address}, {addr.city}, {addr.county}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      
      {Object.keys(validationErrors).length > 0 && currentStep === 1 && (
        <div className="bg-destructive/5 border border-destructive/10 rounded-xl p-3 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
          <p className="text-xs text-destructive font-medium">Please fill in all required fields correctly.</p>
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

  const renderStep2 = () => (
    <div className="space-y-5">
      <DeliveryMethodSelector
        value={deliveryMethod}
        onChange={setDeliveryMethod}
        deliveryFee={baseDeliveryFee}
        isFreeDelivery={isFreeDelivery && deliveryMethod === 'home_delivery'}
      />
      
      <Separator className="bg-border/30" />
      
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

  const renderStep3 = () => (
    <div className="space-y-5">
      {stockValidation && !stockValidation.isValid && (
        <div className="bg-destructive/5 border border-destructive/10 rounded-2xl p-4 space-y-3">
          <div className="flex items-start gap-2">
            <XCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-sm text-destructive">Stock Issues Detected</p>
              <p className="text-xs text-destructive/70 mt-0.5">Some items are no longer available.</p>
            </div>
          </div>
          
          {stockValidation.outOfStockItems.map(({ item }) => (
            <div key={item.product.id} className="flex items-center justify-between bg-card rounded-xl p-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold">{item.product.name}</span>
                <Badge variant="destructive" className="text-[10px] rounded-md">Out of Stock</Badge>
              </div>
              <Button size="sm" variant="outline" onClick={() => handleRemoveAndNotify(item.product.id, item.product.name)} className="text-[10px] h-7 rounded-lg">
                <Bell className="h-3 w-3 mr-1" />
                Notify Me
              </Button>
            </div>
          ))}
          
          {stockValidation.insufficientStockItems.map(({ item, currentStock }) => (
            <div key={item.product.id} className="flex items-center justify-between bg-card rounded-xl p-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold">{item.product.name}</span>
                <Badge variant="secondary" className="text-[10px] rounded-md">Only {currentStock} left</Badge>
              </div>
              <Button size="sm" variant="outline" onClick={() => removeItem(item.product.id)} className="text-[10px] h-7 rounded-lg">
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
      
      <OrderSummaryCard
        items={cartState.items}
        subtotal={cartState.total}
        deliveryFee={finalDeliveryFee}
        isFreeDelivery={isFreeDelivery}
        discountAmount={discountAmount}
        total={totalAmount}
        deliveryMethod={deliveryMethod}
        shippingInfo={deliveryMethod === 'home_delivery' ? { name: contactInfo.name, phone: contactInfo.phone, county: addressInfo.county, city: addressInfo.city, address: addressInfo.address, landmarks: addressInfo.landmarks } : undefined}
        pickupLocation={selectedPickupLocation}
        isLocationLocked={false}
        onEditLocation={() => setCurrentStep(2)}
      />
      
      <Separator className="bg-border/30" />
      
      {/* Payment Methods */}
      <div className="space-y-3">
        <h4 className="font-bold text-xs text-muted-foreground uppercase tracking-widest">Payment Method</h4>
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
                "flex items-center gap-3 p-3.5 border rounded-2xl transition-all text-left",
                paymentMethod === id 
                  ? "border-primary bg-primary/5 shadow-md shadow-primary/10" 
                  : "border-border/30 hover:border-primary/30 hover:bg-muted/20"
              )}
            >
              <div className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                paymentMethod === id ? "bg-primary/10" : "bg-muted/50"
              )}>
                <Icon className={cn("h-4 w-4", paymentMethod === id ? "text-primary" : "text-muted-foreground")} />
              </div>
              <div>
                <p className="font-bold text-xs">{name}</p>
                <p className="text-[10px] text-muted-foreground">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-border/30 pt-4">
        <h4 className="font-bold text-xs mb-3 text-muted-foreground uppercase tracking-widest">Promo Code</h4>
        <CouponInput
          orderTotal={cartState.total}
          appliedCoupon={appliedCoupon}
          onApply={(discount, couponId) => setAppliedCoupon({ id: couponId, code: 'APPLIED', discount })}
          onRemove={() => setAppliedCoupon(null)}
        />
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="space-y-6 py-4">
      <div className="text-center space-y-4">
        <div className="mx-auto w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center">
          <CheckCircle className="h-10 w-10 text-emerald-500" />
        </div>
        <h3 className="text-xl font-black">Order Confirmed!</h3>
        <p className="text-muted-foreground text-sm">
          Order <span className="font-mono font-bold text-foreground">#{confirmedOrderNumber}</span>
        </p>
        <p className="text-xs text-muted-foreground">
          {deliveryMethod === 'pickup' 
            ? "We'll SMS you when your order is ready for pickup."
            : "You'll receive SMS updates about your delivery."
          }
        </p>
      </div>
      
      <div className="bg-muted/30 border border-border/30 rounded-2xl p-4 text-center">
        <p className="text-xs font-bold flex items-center justify-center gap-2">
          <Lock className="w-3.5 h-3.5 text-muted-foreground" />
          Delivery location locked for logistics processing
        </p>
      </div>
      
      {isGuestCheckout && contactInfo.email && (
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
        className="w-full h-12 rounded-xl font-bold" 
        onClick={() => { setIsOpen(false); setOrderConfirmed(false); setCurrentStep(1); }}
      >
        Continue Shopping
      </Button>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full h-12 rounded-xl font-bold text-sm shadow-lg shadow-primary/20" size="lg" disabled={cartState.items.length === 0}>
          <Lock className="w-4 h-4 mr-2" />
          Secure Checkout
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border-border/30">
        <DialogHeader>
          <DialogTitle className="text-lg font-black">
            {orderConfirmed ? 'Order Complete' : 'Checkout'}
          </DialogTitle>
        </DialogHeader>
        
        {/* Step indicator */}
        {!orderConfirmed && (
          <div className="flex items-center gap-1 mb-2 bg-muted/30 rounded-2xl p-2">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <button
                  onClick={() => step.id < currentStep && setCurrentStep(step.id)}
                  disabled={step.id > currentStep}
                  className={cn(
                    "flex items-center gap-1.5 text-xs transition-all flex-1 justify-center py-2.5 rounded-xl font-semibold",
                    step.id === currentStep && "bg-card text-foreground shadow-md",
                    step.id < currentStep && "text-primary/70 hover:text-primary cursor-pointer",
                    step.id > currentStep && "text-muted-foreground/40 cursor-not-allowed"
                  )}
                >
                  <span className={cn(
                    "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black",
                    step.id === currentStep && "bg-primary text-primary-foreground",
                    step.id < currentStep && "bg-primary/20 text-primary",
                    step.id > currentStep && "bg-muted text-muted-foreground/40"
                  )}>
                    {step.id < currentStep ? '✓' : step.id}
                  </span>
                  <span className="hidden sm:inline">{step.name}</span>
                  <span className="sm:hidden">{step.shortName}</span>
                </button>
              </React.Fragment>
            ))}
          </div>
        )}
        
        {orderConfirmed ? renderSuccess() : (
          <>
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            
            <div className="flex justify-between pt-5 border-t border-border/30">
              {currentStep > 1 && (
                <Button variant="outline" onClick={() => setCurrentStep(currentStep - 1)} className="rounded-xl h-11 font-semibold">
                  Back
                </Button>
              )}
              <div className="ml-auto">
                {currentStep === 1 && (
                  <Button onClick={handleContinueToDelivery} className="rounded-xl h-11 font-bold px-8">
                    Continue
                  </Button>
                )}
                {currentStep === 2 && (
                  <Button onClick={handleContinueToPayment} className="rounded-xl h-11 font-bold px-6">
                    Continue to Payment
                  </Button>
                )}
                {currentStep === 3 && (
                  <Button 
                    onClick={handlePlaceOrder} 
                    disabled={isProcessing || (stockValidation && !stockValidation.isValid)}
                    className="min-w-[180px] rounded-xl h-11 font-bold shadow-lg shadow-primary/20"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 mr-2" />
                        Pay KSh {totalAmount.toLocaleString()}
                      </>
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
