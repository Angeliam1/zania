import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Smartphone, Building, Truck, Loader2, CheckCircle, AlertCircle, Lock, LogIn, MapPin, MessageCircle, Copy } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { PickupLocation } from '@/data/pickupLocations';
import { toast } from '@/hooks/use-toast';
import { CouponInput } from './CouponInput';
import { DeliveryMethodSelector, DeliveryMethod } from './DeliveryMethodSelector';
import { PickupLocationSelector } from './PickupLocationSelector';
import { HomeDeliveryForm } from './HomeDeliveryForm';
import { GuestContactForm } from './GuestContactForm';
import { OrderSummaryCard } from './OrderSummaryCard';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { sendOrderNotificationEmail } from '@/utils/emailNotifications';
import { supabase } from '@/integrations/supabase/client';

const steps = [
  { id: 1, name: 'Address', shortName: 'Address', icon: '📍' },
  { id: 2, name: 'Review', shortName: 'Review', icon: '📋' },
  { id: 3, name: 'Payment', shortName: 'Pay', icon: '💳' },
];

// WhatsApp business number – update to your actual number
const WHATSAPP_NUMBER = '254725333337';

const generateOrderNumber = () => {
  return `DD-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
};

const saveOrderLocally = (order: any) => {
  const existing = JSON.parse(localStorage.getItem('dd_orders') || '[]');
  existing.unshift(order);
  localStorage.setItem('dd_orders', JSON.stringify(existing));
};

const CheckoutDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [validationErrors, setValidationErrors] = useState<Record<string, boolean>>({});
  const { state: cartState, clearCart, removeItem } = useCart();
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('');
  const [showGuestPrompt, setShowGuestPrompt] = useState(true);
  const [whatsappUrl, setWhatsappUrl] = useState('');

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

  // Pre-fill from profile when dialog opens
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

  const buildWhatsAppMessage = (orderNumber: string) => {
    const itemsList = cartState.items
      .map(item => `• ${item.product.name} x${item.quantity} — KSh ${(item.product.price * item.quantity).toLocaleString()}`)
      .join('\n');

    const deliveryDetails = deliveryMethod === 'home_delivery'
      ? `📍 Deliver to: ${addressInfo.address}, ${addressInfo.city}, ${addressInfo.county}${addressInfo.landmarks ? ` (Near: ${addressInfo.landmarks})` : ''}`
      : `📍 Pickup at: ${selectedPickupLocation?.name}, ${selectedPickupLocation?.address}`;

    const paymentLabels: Record<string, string> = {
      mpesa: 'M-Pesa',
      card: 'Card',
      bank: 'Bank Transfer',
      cod: 'Cash on Delivery',
    };

    return encodeURIComponent(
      `🛒 *New Order — Digital Den*\n\n` +
      `Order: *#${orderNumber}*\n` +
      `Customer: ${contactInfo.name}\n` +
      `Phone: ${contactInfo.phone}\n` +
      `${contactInfo.email ? `Email: ${contactInfo.email}\n` : ''}` +
      `\n*Items:*\n${itemsList}\n\n` +
      `${discountAmount > 0 ? `Discount: -KSh ${discountAmount.toLocaleString()}\n` : ''}` +
      `*Total: KSh ${totalAmount.toLocaleString()}*\n\n` +
      `${deliveryDetails}\n` +
      `💳 Payment: ${paymentLabels[paymentMethod] || paymentMethod}\n\n` +
      `Please confirm my order. Thank you! 🙏`
    );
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

    try {
      // Generate order number & save locally
      const orderNumber = generateOrderNumber();

      const shippingInfo = deliveryMethod === 'home_delivery'
        ? { name: contactInfo.name, phone: contactInfo.phone, email: contactInfo.email, delivery_method: 'home_delivery', county: addressInfo.county, city: addressInfo.city, address: addressInfo.address, landmarks: addressInfo.landmarks }
        : { name: contactInfo.name, phone: contactInfo.phone, email: contactInfo.email, delivery_method: 'pickup', pickup_location_name: selectedPickupLocation?.name, pickup_location_address: selectedPickupLocation?.address };

      const orderItems = cartState.items.map(item => ({
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.image,
      }));

      const order: any = {
        order_number: orderNumber,
        status: 'pending',
        items: orderItems,
        subtotal: cartState.total,
        delivery_fee: finalDeliveryFee,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        shipping_info: shippingInfo,
        created_at: new Date().toISOString(),
      };

      // Always save locally as fallback
      saveOrderLocally(order);

      // Try to save to database if user is authenticated
      if (user && !user.is_anonymous) {
        try {
          const { data: dbOrder, error: dbError } = await supabase
            .from('orders')
            .insert({
              order_number: orderNumber,
              status: 'pending',
              items: orderItems as any,
              subtotal: cartState.total,
              delivery_fee: finalDeliveryFee,
              total_amount: totalAmount,
              payment_method: paymentMethod,
              shipping_info: shippingInfo as any,
              user_id: user.id,
            })
            .select()
            .single();

          if (dbError) {
            console.error('Failed to save order to database:', dbError);
          } else {
            console.log('✅ Order saved to database:', dbOrder.id);
            order.id = dbOrder.id;
          }
        } catch (dbErr) {
          console.error('Database save error:', dbErr);
        }
      }

      // Send email notification to shop owner
      const deliveryAddr = deliveryMethod === 'home_delivery'
        ? `${addressInfo.address}, ${addressInfo.city}, ${addressInfo.county}`
        : `Pickup: ${selectedPickupLocation?.name}`;

      try {
        const emailSent = await sendOrderNotificationEmail({
          orderNumber,
          customerName: contactInfo.name,
          customerPhone: contactInfo.phone,
          customerEmail: contactInfo.email,
          items: orderItems,
          totalAmount,
          deliveryAddress: deliveryAddr,
          paymentMethod,
        });
        
        if (emailSent) {
          console.log('✅ Order notification email sent to shop owner');
        } else {
          console.warn('⚠️ Email notification failed silently');
        }
      } catch (emailError) {
        console.error('❌ Email notification error:', emailError);
      }

      // Send order confirmation to buyer via edge function
      if (contactInfo.email) {
        try {
          await supabase.functions.invoke('send-order-notification', {
            body: {
              customerEmail: contactInfo.email,
              customerName: contactInfo.name,
              orderNumber,
              orderStatus: 'confirmed',
              orderItems: orderItems.map(item => ({
                name: item.name,
                quantity: item.quantity,
                price: item.price,
              })),
              totalAmount,
              shippingAddress: deliveryAddr,
              trackingUrl: `${window.location.origin}/track-order`,
            },
          });
          console.log('✅ Buyer confirmation email sent');
        } catch (buyerEmailErr) {
          console.error('Buyer email failed:', buyerEmailErr);
        }
      }

      // Build WhatsApp link (optional fallback for customer)
      const message = buildWhatsAppMessage(orderNumber);
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
      setWhatsappUrl(waUrl);

      clearCart();
      setConfirmedOrderNumber(orderNumber);
      setOrderConfirmed(true);

      toast({ title: "Order placed! 🎉", description: `Order #${orderNumber} confirmed. We'll contact you shortly.` });
    } catch (error) {
      console.error('Checkout error:', error);
      toast({ title: "Order failed", description: error instanceof Error ? error.message : "Something went wrong.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const clearError = (field: string) => {
    setValidationErrors(prev => ({ ...prev, [field]: false }));
  };

  const copyOrderNumber = () => {
    navigator.clipboard.writeText(confirmedOrderNumber);
    toast({ title: "Copied!", description: "Order number copied to clipboard." });
  };

  // ─── RENDER STEPS ──────────────────────────────────

  const renderStep1 = () => (
    <div className="space-y-5">
      {(!user || user?.is_anonymous) && showGuestPrompt && (
        <div className="bg-muted/30 border rounded-2xl p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <LogIn className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="font-bold text-sm">Have an account?</p>
              <p className="text-xs text-muted-foreground mt-0.5">Sign in for faster checkout with saved details</p>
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

      {user && profile && (
        <div className="bg-primary/5 border border-primary/10 rounded-xl p-3">
          <p className="text-xs font-medium text-primary flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5" />
            Details pre-filled from your profile
          </p>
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
        <div className="mx-auto w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center">
          <CheckCircle className="h-10 w-10 text-primary" />
        </div>
        <h3 className="text-xl font-black">Order Submitted!</h3>
        <div className="flex items-center justify-center gap-2">
          <p className="text-muted-foreground text-sm">
            Order <span className="font-mono font-bold text-foreground">#{confirmedOrderNumber}</span>
          </p>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copyOrderNumber}>
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="bg-muted/30 border border-border/30 rounded-2xl p-4 space-y-3">
        <p className="text-sm font-semibold text-center">Send your order via WhatsApp to confirm</p>
        <p className="text-xs text-muted-foreground text-center">
          Tap the button below to send your order details. We'll confirm and arrange {deliveryMethod === 'pickup' ? 'pickup' : 'delivery'}.
        </p>
        <Button
          className="w-full h-12 rounded-xl font-bold bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,38%)] text-primary-foreground"
          onClick={() => window.open(whatsappUrl, '_blank')}
        >
          <MessageCircle className="w-5 h-5 mr-2" />
          Send Order on WhatsApp
        </Button>
      </div>

      {contactInfo.email && (
        <div className="bg-muted/30 border border-border/30 rounded-2xl p-4 text-center">
          <p className="text-xs text-muted-foreground">
            A copy of your order has been saved locally. You can also email your order details to <span className="font-medium text-foreground">{contactInfo.email}</span>.
          </p>
        </div>
      )}

      <Button
        variant="outline"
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
            {steps.map((step) => (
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
                    disabled={isProcessing}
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
                        Place Order — KSh {totalAmount.toLocaleString()}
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
