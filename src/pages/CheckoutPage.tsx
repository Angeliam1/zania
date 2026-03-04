import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingBag, ArrowLeft, Trash2, Plus, Minus } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CheckoutDialog from '@/components/Checkout/CheckoutDialog';

const CheckoutPage = () => {
  const { state: cartState, removeItem, updateQuantity } = useCart();
  const navigate = useNavigate();

  if (cartState.items.length === 0) {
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

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="flex-1 py-6 md:py-10">
        <div className="container mx-auto px-4 max-w-5xl">
          <Button variant="ghost" size="sm" className="mb-4" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <h1 className="text-2xl font-bold">Shopping Cart ({cartState.items.length})</h1>
              
              {cartState.items.map(item => (
                <Card key={item.product.id}>
                  <CardContent className="p-4 flex gap-4">
                    <img
                      src={item.product.image || '/placeholder.svg'}
                      alt={item.product.name}
                      className="w-20 h-20 md:w-24 md:h-24 object-cover rounded-lg border"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm md:text-base truncate">{item.product.name}</h3>
                      <p className="text-primary font-bold mt-1">KSh {item.product.price.toLocaleString()}</p>
                      {item.product.inStock ? (
                        <p className="text-xs text-emerald-600 mt-1">In Stock</p>
                      ) : (
                        <p className="text-xs text-destructive mt-1">Out of Stock</p>
                      )}
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center border rounded-lg">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, Math.max(1, item.quantity - 1))}>
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <Button variant="ghost" size="sm" className="text-destructive text-xs" onClick={() => removeItem(item.product.id)}>
                          <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
                        </Button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">KSh {(item.product.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div className="space-y-4">
              <Card className="sticky top-24">
                <CardContent className="p-6 space-y-4">
                  <h2 className="font-bold text-lg">Order Summary</h2>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal ({cartState.items.length} items)</span>
                      <span className="font-medium">KSh {cartState.total.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium text-emerald-600">FREE</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between text-base">
                      <span className="font-bold">Total</span>
                      <span className="font-bold text-primary">KSh {cartState.total.toLocaleString()}</span>
                    </div>
                  </div>
                  <CheckoutDialog />
                  <p className="text-[10px] text-center text-muted-foreground">
                    Secure checkout · 30-day returns · Free delivery
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CheckoutPage;
