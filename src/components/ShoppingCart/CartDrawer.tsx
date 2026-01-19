import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Plus, Minus, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { ScrollArea } from '@/components/ui/scroll-area';
import CheckoutDialog from '@/components/Checkout/CheckoutDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface CartDrawerProps {
  mobileView?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const CartDrawer = ({ mobileView = false, open, onOpenChange }: CartDrawerProps) => {
  const { state, updateQuantity, removeItem, clearCart } = useCart();

  const deliveryFee = 200;
  const freeDeliveryThreshold = 5000;
  const subtotal = state.total;
  const totalWithDelivery = subtotal >= freeDeliveryThreshold ? subtotal : subtotal + deliveryFee;

  // Controlled mode if open/onOpenChange are provided
  const isControlled = open !== undefined;

  const sheetProps = isControlled 
    ? { open, onOpenChange } 
    : {};

  return (
    <Sheet {...sheetProps}>
      {!isControlled && (
        <SheetTrigger asChild>
          {mobileView ? (
            <button className="flex flex-col items-center space-y-1 text-muted-foreground hover:text-primary transition-colors relative">
              <div className="relative">
                <ShoppingCart className="w-6 h-6" />
                {state.itemCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                  >
                    {state.itemCount}
                  </Badge>
                )}
              </div>
              <span className="text-xs font-medium">Cart</span>
            </button>
          ) : (
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {state.itemCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {state.itemCount}
                </Badge>
              )}
              <span className="sr-only">Shopping cart</span>
            </Button>
          )}
        </SheetTrigger>
      )}
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Shopping Cart ({state.itemCount} items)
          </SheetTitle>
        </SheetHeader>

        {state.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground mb-6">Add some products to get started</p>
            <SheetClose asChild>
              <Button>Continue Shopping</Button>
            </SheetClose>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-4 py-4">
                {state.items.filter(item => item?.product?.id).map((item) => (
                  <div key={item.product.id} className="flex gap-4">
                    <img
                      src={item.product.image || '/placeholder.svg'}
                      alt={item.product.name || 'Product'}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm leading-tight mb-1">
                        {item.product.name || 'Unknown Product'}
                      </h4>
                      <p className="text-xs text-muted-foreground mb-2">
                        {item.product.brand || ''}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-sm font-medium w-8 text-center">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive hover:text-destructive"
                          onClick={() => removeItem(item.product.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">
                        KSh {((item.product.price || 0) * item.quantity).toLocaleString()}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-muted-foreground">
                          KSh {(item.product.price || 0).toLocaleString()} each
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="border-t pt-4 space-y-4">
              {/* Clear Cart Button */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear Cart
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear Shopping Cart?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will remove all {state.itemCount} item{state.itemCount !== 1 ? 's' : ''} from your cart. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={clearCart}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Clear Cart
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              {/* Delivery Info */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>KSh {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Delivery</span>
                  <span>
                    {subtotal >= freeDeliveryThreshold ? (
                      <span className="text-primary font-medium">FREE</span>
                    ) : (
                      `KSh ${deliveryFee}`
                    )}
                  </span>
                </div>
                {subtotal < freeDeliveryThreshold && (
                  <p className="text-xs text-muted-foreground">
                    Add KSh {(freeDeliveryThreshold - subtotal).toLocaleString()} more for free delivery
                  </p>
                )}
              </div>

              <Separator />

              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>KSh {totalWithDelivery.toLocaleString()}</span>
              </div>

              <div className="space-y-2">
                <CheckoutDialog />
                <SheetClose asChild>
                  <Button variant="outline" className="w-full">
                    Continue Shopping
                  </Button>
                </SheetClose>
              </div>

              {/* Payment Methods */}
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-2">We accept</p>
                <div className="flex justify-center gap-2 text-xs">
                  <span className="px-2 py-1 bg-primary/10 text-primary rounded">M-Pesa</span>
                  <span className="px-2 py-1 bg-destructive/10 text-destructive rounded">Airtel Money</span>
                  <span className="px-2 py-1 bg-accent text-accent-foreground rounded">Bank Transfer</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;