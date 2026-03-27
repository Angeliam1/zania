import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  ShoppingBag, ArrowLeft, Trash2, Plus, Minus, Lock, Loader2, CheckCircle, AlertCircle,
  LogIn, CreditCard, Smartphone, Building, Truck, MessageCircle, Copy, MapPin, Receipt, Calendar
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { GuestContactForm } from '@/components/Checkout/GuestContactForm';
import { DeliveryMethodSelector, DeliveryMethod } from '@/components/Checkout/DeliveryMethodSelector';
import { HomeDeliveryForm } from '@/components/Checkout/HomeDeliveryForm';
import { PickupLocationSelector } from '@/components/Checkout/PickupLocationSelector';
import { OrderSummaryCard } from '@/components/Checkout/OrderSummaryCard';
import { CouponInput } from '@/components/Checkout/CouponInput';
import { PickupLocation } from '@/data/pickupLocations';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { sendOrderNotificationEmail } from '@/utils/emailNotifications';
import { buildReceiptData, saveReceiptToDatabase, sendReceiptEmail } from '@/utils/receiptUtils';
import ReceiptModal from '@/components/Receipt/ReceiptModal';
import { useLoyaltyRewards } from '@/hooks/useLoyaltyRewards';
import BNPLSelector from '@/components/Checkout/BNPLSelector';
import MpesaPayment from '@/components/Checkout/MpesaPayment';
import { sendOrderSMS } from '@/utils/smsNotifications';
import { supabase } from '@/integrations/supabase/client';

const WHATSAPP_NUMBER = '254725333337';

const steps = [
  { id: 1, name: 'Contact & Address', shortName: 'Address', icon: MapPin },
  { id: 2, name: 'Review Order', shortName: 'Review', icon: ShoppingBag },
  { id: 3, name: 'Payment', shortName: 'Pay', icon: CreditCard },
];

const generateOrderNumber = () => `ZN-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

const saveOrderLocally = (order: any) => {
  const existing = JSON.parse(localStorage.getItem('dd_orders') || '[]');
  existing.unshift(order);
  localStorage.setItem('dd_orders', JSON.stringify(existing));
};

const CheckoutPage = () => {
  const { state: cartState, clearCart, removeItem, updateQuantity } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { awardPointsForPurchase } = useLoyaltyRewards();

  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<any>(null);
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, boolean>>({});

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('home_delivery');
  const [selectedPickupLocation, setSelectedPickupLocation] = useState<PickupLocation | null>(null);
  const [contactInfo, setContactInfo] = useState({ name: '', phone: '', email: '' });
  const [addressInfo, setAddressInfo] = useState({ county: '', city: '', address: '', landmarks: '' });
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [appliedCoupon, setAppliedCoupon] = useState<{ id: string; code: string; discount: number } | null>(null);
  const [selectedBnplPlan, setSelectedBnplPlan] = useState<any>(null);
  const [showMpesaSTK, setShowMpesaSTK] = useState(false);

  const discountAmount = appliedCoupon?.discount || 0;
  const totalAmount = cartState.total - discountAmount;

  useEffect(() => {
    if (profile || user) {
      const firstName = profile?.first_name || '';
      const lastName = profile?.last_name || '';
      setContactInfo(prev => ({
        name: `${firstName} ${lastName}`.trim() || prev.name,
        phone: profile?.phone || prev.phone,
        email: user?.email || prev.email,
      }));
      setAddressInfo(prev => ({
        county: profile?.county || prev.county,
        city: profile?.city || prev.city,
        address: profile?.address || prev.address,
        landmarks: profile?.landmarks || prev.landmarks,
      }));
    }
  }, [profile, user]);

  const validateContact = (): Record<string, boolean> => {
    const errors: Record<string, boolean> = {};
    if (!contactInfo.name.trim()) errors.name = true;
    if (!contactInfo.phone.trim()) errors.phone = true;
    const phoneRegex = /^(\+254|0)[17]\d{8}$/;
    if (contactInfo.phone && !phoneRegex.test(contactInfo.phone.replace(/\s/g, ''))) errors.phone = true;
    if (contactInfo.email) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactInfo.email)) errors.email = true;
    }
    return errors;
  };

  const validateDelivery = (): Record<string, boolean> => {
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

  const handleNext = () => {
    if (currentStep === 1) {
      const contactErr = validateContact();
      const deliveryErr = validateDelivery();
      const allErr = { ...contactErr, ...deliveryErr };
      setValidationErrors(allErr);
      if (Object.keys(allErr).length > 0) {
        toast({ title: "Please check your details", description: "Fill in all required fields.", variant: "destructive" });
        return;
      }
    }
    setCurrentStep(prev => Math.min(prev + 1, 3));
  };

  const buildWhatsAppMessage = (orderNumber: string) => {
    const itemsList = cartState.items
      .map(item => `• ${item.product.name} x${item.quantity} — KSh ${(item.product.price * item.quantity).toLocaleString()}`)
      .join('\n');
    const deliveryDetails = deliveryMethod === 'home_delivery'
      ? `📍 Deliver to: ${addressInfo.address}, ${addressInfo.city}, ${addressInfo.county}`
      : `📍 Pickup at: ${selectedPickupLocation?.name}, ${selectedPickupLocation?.address}`;
    const paymentLabels: Record<string, string> = { mpesa: 'M-Pesa', card: 'Card', bank: 'Bank Transfer', cod: 'Cash on Delivery' };
    return encodeURIComponent(
      `🛒 *New Order — ZANIA*\n\nOrder: *#${orderNumber}*\nCustomer: ${contactInfo.name}\nPhone: ${contactInfo.phone}\n${contactInfo.email ? `Email: ${contactInfo.email}\n` : ''}\n*Items:*\n${itemsList}\n\n${discountAmount > 0 ? `Discount: -KSh ${discountAmount.toLocaleString()}\n` : ''}*Total: KSh ${totalAmount.toLocaleString()}*\n\n${deliveryDetails}\n💳 Payment: ${paymentLabels[paymentMethod] || paymentMethod}\n\nPlease confirm my order. Thank you! 🙏`
    );
  };

  const handlePlaceOrder = async () => {
    const allErrors = { ...validateContact(), ...validateDelivery() };
    if (Object.keys(allErrors).length > 0) {
      setValidationErrors(allErrors);
      setCurrentStep(1);
      return;
    }
    setIsProcessing(true);
    try {
      const orderNumber = generateOrderNumber();
      const shippingInfo = deliveryMethod === 'home_delivery'
        ? { ...contactInfo, delivery_method: 'home_delivery', ...addressInfo }
        : { ...contactInfo, delivery_method: 'pickup', pickup_location_name: selectedPickupLocation?.name, pickup_location_address: selectedPickupLocation?.address };

      const orderItems = cartState.items.map(item => ({ name: item.product.name, price: item.product.price, quantity: item.quantity, image: item.product.image, product_id: item.product.id?.split('__')[0], vendor_id: item.product.vendorId || null }));
      const orderId = crypto.randomUUID();
      const order: any = {
        id: orderId, order_number: orderNumber, status: 'pending',
        items: orderItems,
        subtotal: cartState.total, delivery_fee: 0, total_amount: totalAmount,
        payment_method: paymentMethod, shipping_info: shippingInfo, created_at: new Date().toISOString(),
      };

      // Save to database if authenticated
      if (user) {
        try {
          const { data: dbOrder, error: dbError } = await supabase
            .from('orders')
            .insert({
              order_number: orderNumber, status: 'pending', items: orderItems as any,
              subtotal: cartState.total, delivery_fee: 0, total_amount: totalAmount,
              payment_method: paymentMethod, shipping_info: shippingInfo as any, user_id: user.id,
            })
            .select()
            .single();
          if (!dbError && dbOrder) {
            order.id = dbOrder.id;
            // Fire notifications for admin, vendor(s), and customer
            try {
              await supabase.rpc('notify_order_placed' as any, {
                p_order_id: dbOrder.id,
                p_order_number: orderNumber,
                p_user_id: user.id,
                p_items: orderItems,
              });
            } catch { /* non-blocking */ }
          }
          if (dbError) {
            console.error('Order DB insert failed:', dbError);
          }
        } catch (err) {
          console.error('Order DB insert exception:', err);
        }
      }

      saveOrderLocally(order);
      setConfirmedOrder(order);

      // Auto-generate receipt and send emails (non-blocking)
      const receiptData = buildReceiptData(order);
      try {
        await sendOrderNotificationEmail({
          orderNumber, customerName: contactInfo.name, customerPhone: contactInfo.phone, customerEmail: contactInfo.email,
          items: order.items, totalAmount,
          deliveryAddress: deliveryMethod === 'home_delivery' ? `${addressInfo.address}, ${addressInfo.city}, ${addressInfo.county}` : `Pickup: ${selectedPickupLocation?.name}`,
          paymentMethod,
        });
      } catch { /* non-blocking */ }

      // Send receipt email to customer
      try {
        if (contactInfo.email) {
          await sendReceiptEmail(receiptData, contactInfo.email);
        }
      } catch { /* non-blocking */ }

      // Save receipt to database (non-blocking)
      try {
        if (order.id) {
          await saveReceiptToDatabase(order.id, receiptData);
        }
      } catch { /* non-blocking */ }

      // Award loyalty points (non-blocking)
      try { await awardPointsForPurchase(totalAmount, orderNumber); } catch {}

      // Send order SMS notification (non-blocking)
      try { await sendOrderSMS(contactInfo.phone, orderNumber, 'pending'); } catch {}

      setWhatsappUrl(`https://wa.me/${WHATSAPP_NUMBER}?text=${buildWhatsAppMessage(orderNumber)}`);
      clearCart();
      setConfirmedOrderNumber(orderNumber);
      setOrderConfirmed(true);
      toast({ title: "Order placed! 🎉", description: `Order #${orderNumber} confirmed.` });
    } catch (error) {
      toast({ title: "Order failed", description: error instanceof Error ? error.message : "Something went wrong.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const clearError = (field: string) => setValidationErrors(prev => ({ ...prev, [field]: false }));

  // Empty cart
  if (cartState.items.length === 0 && !orderConfirmed) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex items-center justify-center py-16">
          <div className="text-center">
            <ShoppingBag className="h-16 w-16 mx-auto mb-4 text-muted-foreground/40" />
            <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Add some products to get started</p>
            <Button onClick={() => navigate('/products')}>Continue Shopping</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Order success
  if (orderConfirmed) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 py-10">
          <div className="container mx-auto px-4 max-w-lg">
            <div className="text-center space-y-6">
              <div className="mx-auto w-24 h-24 bg-primary/10 rounded-3xl flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-primary" />
              </div>
              <h1 className="text-2xl font-black">Order Submitted!</h1>
              <div className="flex items-center justify-center gap-2">
                <p className="text-muted-foreground text-sm">
                  Order <span className="font-mono font-bold text-foreground">#{confirmedOrderNumber}</span>
                </p>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { navigator.clipboard.writeText(confirmedOrderNumber); toast({ title: "Copied!" }); }}>
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>

              <Card className="text-left">
                <CardContent className="p-5 space-y-3">
                  <p className="text-sm font-semibold text-center">Confirm your order via WhatsApp</p>
                  <p className="text-xs text-muted-foreground text-center">Tap below to send order details. We'll confirm and arrange delivery.</p>
                  <Button className="w-full h-12 rounded-xl font-bold bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,38%)] text-primary-foreground" onClick={() => window.open(whatsappUrl, '_blank')}>
                    <MessageCircle className="w-5 h-5 mr-2" /> Send Order on WhatsApp
                  </Button>
                </CardContent>
              </Card>

              {confirmedOrder && (
                <ReceiptModal
                  order={confirmedOrder}
                  trigger={
                    <Button variant="outline" className="w-full rounded-xl h-11 font-semibold">
                      <Receipt className="w-4 h-4 mr-2" /> View Receipt
                    </Button>
                  }
                />
              )}

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => navigate('/orders')}>View Orders</Button>
                <Button className="flex-1 rounded-xl" onClick={() => navigate('/products')}>Continue Shopping</Button>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="flex-1 py-6 md:py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          <Button variant="ghost" size="sm" className="mb-4" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>

          {/* Step Indicator */}
          <div className="flex items-center gap-1 mb-8 bg-muted/30 rounded-2xl p-2 max-w-xl mx-auto">
            {steps.map((step) => (
              <button
                key={step.id}
                onClick={() => step.id < currentStep && setCurrentStep(step.id)}
                disabled={step.id > currentStep}
                className={cn(
                  "flex items-center gap-1.5 text-sm transition-all flex-1 justify-center py-3 rounded-xl font-semibold",
                  step.id === currentStep && "bg-card text-foreground shadow-md",
                  step.id < currentStep && "text-primary/70 hover:text-primary cursor-pointer",
                  step.id > currentStep && "text-muted-foreground/40 cursor-not-allowed"
                )}
              >
                <span className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-xs font-black",
                  step.id === currentStep && "bg-primary text-primary-foreground",
                  step.id < currentStep && "bg-primary/20 text-primary",
                  step.id > currentStep && "bg-muted text-muted-foreground/40"
                )}>
                  {step.id < currentStep ? '✓' : step.id}
                </span>
                <span className="hidden sm:inline">{step.name}</span>
                <span className="sm:hidden">{step.shortName}</span>
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step 1: Contact & Address */}
              {currentStep === 1 && (
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <h2 className="text-lg font-bold">Contact & Delivery</h2>

                    {!user && (
                      <div className="bg-muted/30 border rounded-2xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <LogIn className="h-4 w-4 text-primary" />
                          <div>
                            <p className="font-bold text-sm">Have an account?</p>
                            <p className="text-xs text-muted-foreground">Sign in for faster checkout</p>
                          </div>
                        </div>
                        <Button size="sm" onClick={() => navigate('/auth')}>Sign In</Button>
                      </div>
                    )}

                    {user && profile && (
                      <div className="bg-primary/5 border border-primary/10 rounded-xl p-3">
                        <p className="text-xs font-medium text-primary flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5" /> Details pre-filled from your profile
                        </p>
                      </div>
                    )}

                    {Object.keys(validationErrors).length > 0 && (
                      <div className="bg-destructive/5 border border-destructive/10 rounded-xl p-3 flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-destructive font-medium">Please fill in all required fields correctly.</p>
                      </div>
                    )}

                    <GuestContactForm
                      name={contactInfo.name} phone={contactInfo.phone} email={contactInfo.email}
                      onChange={(field, value) => setContactInfo(prev => ({ ...prev, [field]: value }))}
                      errors={validationErrors} clearError={clearError}
                    />

                    <Separator />

                    <DeliveryMethodSelector
                      value={deliveryMethod} onChange={setDeliveryMethod}
                      deliveryFee={0} isFreeDelivery={true}
                    />

                    {deliveryMethod === 'home_delivery' ? (
                      <HomeDeliveryForm
                        county={addressInfo.county} city={addressInfo.city} address={addressInfo.address} landmarks={addressInfo.landmarks}
                        onChange={(field, value) => setAddressInfo(prev => ({ ...prev, [field]: value }))}
                        errors={validationErrors} clearError={clearError}
                      />
                    ) : (
                      <PickupLocationSelector
                        selectedLocationId={selectedPickupLocation?.id || ''}
                        onSelect={setSelectedPickupLocation}
                        hasError={validationErrors.pickupLocation}
                      />
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Review Order */}
              {currentStep === 2 && (
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <h2 className="text-lg font-bold">Review Your Order ({cartState.items.length} items)</h2>
                    {cartState.items.map(item => (
                      <div key={item.product.id} className="flex gap-4 p-3 bg-muted/20 rounded-xl">
                        <img src={item.product.image || '/placeholder.svg'} alt={item.product.name} className="w-16 h-16 object-cover rounded-lg border" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm truncate">{item.product.name}</h3>
                          <p className="text-primary font-bold text-sm mt-1">KSh {item.product.price.toLocaleString()}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex items-center border rounded-lg">
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.product.id, Math.max(1, item.quantity - 1))}>
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-7 text-center text-xs font-medium">{item.quantity}</span>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <Button variant="ghost" size="sm" className="text-destructive text-xs h-7" onClick={() => removeItem(item.product.id)}>
                              <Trash2 className="h-3 w-3 mr-1" /> Remove
                            </Button>
                          </div>
                        </div>
                        <p className="font-bold text-sm whitespace-nowrap">KSh {(item.product.price * item.quantity).toLocaleString()}</p>
                      </div>
                    ))}

                    <Separator />

                    <OrderSummaryCard
                      items={cartState.items} subtotal={cartState.total} deliveryFee={0}
                      isFreeDelivery={true} discountAmount={discountAmount} total={totalAmount}
                      deliveryMethod={deliveryMethod}
                      shippingInfo={deliveryMethod === 'home_delivery' ? { name: contactInfo.name, phone: contactInfo.phone, county: addressInfo.county, city: addressInfo.city, address: addressInfo.address, landmarks: addressInfo.landmarks } : undefined}
                      pickupLocation={selectedPickupLocation}
                      onEditLocation={() => setCurrentStep(1)}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Payment */}
              {currentStep === 3 && (
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <h2 className="text-lg font-bold">Payment Method</h2>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: 'mpesa', icon: Smartphone, name: 'M-Pesa', desc: 'Mobile Money' },
                        { id: 'card', icon: CreditCard, name: 'Card', desc: 'Visa/Mastercard' },
                        { id: 'bank', icon: Building, name: 'Bank', desc: 'Bank Transfer' },
                        { id: 'cod', icon: Truck, name: 'Cash', desc: 'Pay on Delivery' },
                      ].map(({ id, icon: Icon, name, desc }) => (
                        <button key={id} type="button" onClick={() => setPaymentMethod(id)}
                          className={cn(
                            "flex items-center gap-3 p-4 border rounded-2xl transition-all text-left",
                            paymentMethod === id ? "border-primary bg-primary/5 shadow-md shadow-primary/10" : "border-border/30 hover:border-primary/30 hover:bg-muted/20"
                          )}>
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", paymentMethod === id ? "bg-primary/10" : "bg-muted/50")}>
                            <Icon className={cn("h-5 w-5", paymentMethod === id ? "text-primary" : "text-muted-foreground")} />
                          </div>
                          <div>
                            <p className="font-bold text-sm">{name}</p>
                            <p className="text-xs text-muted-foreground">{desc}</p>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* M-Pesa STK Push */}
                    {paymentMethod === 'mpesa' && (
                      <MpesaPayment
                        phone={contactInfo.phone}
                        amount={selectedBnplPlan ? Math.ceil((totalAmount * (1 + (selectedBnplPlan.interest_rate || 0) / 100)) / selectedBnplPlan.installments) : totalAmount}
                        orderNumber={`DD-Preview`}
                        onSuccess={(receipt) => toast({ title: "Payment received!", description: `M-Pesa receipt: ${receipt}` })}
                        onError={(err) => console.warn('M-Pesa error:', err)}
                      />
                    )}

                    <Separator />

                    {/* BNPL */}
                    <BNPLSelector
                      orderTotal={totalAmount}
                      onSelect={setSelectedBnplPlan}
                      selectedPlanId={selectedBnplPlan?.id}
                    />

                    <Separator />

                    <div>
                      <h4 className="font-bold text-xs mb-3 text-muted-foreground uppercase tracking-widest">Promo Code</h4>
                      <CouponInput
                        orderTotal={cartState.total} appliedCoupon={appliedCoupon}
                        onApply={(discount, couponId) => setAppliedCoupon({ id: couponId, code: 'APPLIED', discount })}
                        onRemove={() => setAppliedCoupon(null)}
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Navigation */}
              <div className="flex justify-between">
                {currentStep > 1 ? (
                  <Button variant="outline" onClick={() => setCurrentStep(currentStep - 1)} className="rounded-xl h-11 font-semibold">Back</Button>
                ) : <div />}
                {currentStep < 3 ? (
                  <Button onClick={handleNext} className="rounded-xl h-11 font-bold px-8">Continue</Button>
                ) : (
                  <Button onClick={handlePlaceOrder} disabled={isProcessing} className="min-w-[200px] rounded-xl h-11 font-bold shadow-lg shadow-primary/20">
                    {isProcessing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</> : <><Lock className="w-4 h-4 mr-2" /> Place Order — KSh {totalAmount.toLocaleString()}</>}
                  </Button>
                )}
              </div>
            </div>

            {/* Sticky Order Summary Sidebar */}
            <div className="hidden lg:block">
              <div className="sticky top-24 space-y-4">
                <Card>
                  <CardContent className="p-5 space-y-4">
                    <h3 className="font-bold text-base">Order Summary</h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {cartState.items.map(item => (
                        <div key={item.product.id} className="flex justify-between text-sm">
                          <span className="text-muted-foreground truncate flex-1 mr-2">{item.quantity}x {item.product.name}</span>
                          <span className="font-medium">KSh {(item.product.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                    <Separator />
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>KSh {cartState.total.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Delivery</span>
                        <span className="text-primary font-medium">FREE</span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-primary">
                          <span>Discount</span>
                          <span>-KSh {discountAmount.toLocaleString()}</span>
                        </div>
                      )}
                      <Separator />
                      <div className="flex justify-between font-bold text-base">
                        <span>Total</span>
                        <span className="text-primary">KSh {totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground justify-center pt-2">
                      <Lock className="h-3 w-3" /> Secure checkout · 30-day returns · Free delivery
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CheckoutPage;
