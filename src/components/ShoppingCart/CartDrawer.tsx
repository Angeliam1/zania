import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Plus, Minus, Trash2, Bookmark, BookmarkCheck, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { ScrollArea } from '@/components/ui/scroll-area';
import CheckoutDialog from '@/components/Checkout/CheckoutDialog';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Product } from '@/types';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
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
  const { state, updateQuantity, removeItem, clearCart, addItem } = useCart();
  const [savedItems, setSavedItems] = useLocalStorage<Product[]>('saved-for-later', []);
  const [showSaved, setShowSaved] = useState(false);

  const subtotal = state.total;
  const isControlled = open !== undefined;
  const sheetProps = isControlled ? { open, onOpenChange } : {};

  const handleSaveForLater = (product: Product) => {
    const alreadySaved = savedItems.some(item => item.id === product.id);
    if (!alreadySaved) {
      setSavedItems([...savedItems, product]);
    }
    removeItem(product.id);
    toast({ title: "Saved for later", description: `${product.name} moved to saved items.` });
  };

  const handleMoveToCart = (product: Product) => {
    addItem(product);
    setSavedItems(savedItems.filter(item => item.id !== product.id));
    toast({ title: "Moved to cart", description: `${product.name} added back to cart.` });
  };

  const handleRemoveSaved = (productId: string) => {
    setSavedItems(savedItems.filter(item => item.id !== productId));
  };

  return (
    <Sheet {...sheetProps}>
      {!isControlled && (
        <SheetTrigger asChild>
          {mobileView ? (
            <button className="flex flex-col items-center space-y-1 text-muted-foreground hover:text-primary transition-colors relative">
              <div className="relative">
                <ShoppingCart className="w-6 h-6" />
                {state.itemCount > 0 && (
                  <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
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
                <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                  {state.itemCount}
                </Badge>
              )}
              <span className="sr-only">Shopping cart</span>
            </Button>
          )}
        </SheetTrigger>
      )}
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Shopping Cart ({state.itemCount})
          </SheetTitle>
        </SheetHeader>

        {state.items.length === 0 && savedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 text-center">
            <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground mb-6 text-sm">Add some products to get started</p>
            <SheetClose asChild>
              <Button className="rounded-xl">Continue Shopping</Button>
            </SheetClose>
          </div>
        ) : (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Tab Toggle */}
            {savedItems.length > 0 && (
              <div className="flex gap-1 bg-muted/50 rounded-xl p-1 mb-3">
                <button
                  onClick={() => setShowSaved(false)}
                  className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-all ${!showSaved ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
                >
                  Cart ({state.itemCount})
                </button>
                <button
                  onClick={() => setShowSaved(true)}
                  className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-all flex items-center justify-center gap-1 ${showSaved ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
                >
                  <Bookmark className="w-3 h-3" />
                  Saved ({savedItems.length})
                </button>
              </div>
            )}

            {showSaved ? (
              /* Saved Items */
              <ScrollArea className="flex-1 pr-4">
                <div className="space-y-3 py-2">
                  {savedItems.map((product) => (
                    <div key={product.id} className="flex gap-3 bg-muted/30 rounded-xl p-3">
                      <img
                        src={product.image || '/placeholder.svg'}
                        alt={product.name}
                        className="w-14 h-14 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-xs leading-tight mb-1 line-clamp-2">{product.name}</h4>
                        <p className="text-sm font-bold text-foreground">KSh {product.price.toLocaleString()}</p>
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" className="h-7 text-[10px] rounded-lg" onClick={() => handleMoveToCart(product)}>
                            <ShoppingCart className="w-3 h-3 mr-1" />
                            Move to Cart
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-[10px] text-destructive hover:text-destructive rounded-lg" onClick={() => handleRemoveSaved(product.id)}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              /* Cart Items */
              <>
                <ScrollArea className="flex-1 pr-4">
                  <div className="space-y-3 py-2">
                    {state.items.filter(item => item?.product?.id).map((item) => (
                      <div key={item.product.id} className="flex gap-3">
                        <img
                          src={item.product.image || '/placeholder.svg'}
                          alt={item.product.name || 'Product'}
                          className="w-16 h-16 object-cover rounded-xl"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm leading-tight mb-1">{item.product.name || 'Unknown Product'}</h4>
                          <p className="text-xs text-muted-foreground mb-2">{item.product.brand || ''}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <Button variant="outline" size="icon" className="h-7 w-7 rounded-lg" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="text-sm font-semibold w-7 text-center">{item.quantity}</span>
                              <Button variant="outline" size="icon" className="h-7 w-7 rounded-lg" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-primary"
                                onClick={() => handleSaveForLater(item.product)}
                                title="Save for later"
                              >
                                <Bookmark className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:text-destructive"
                                onClick={() => removeItem(item.product.id)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-sm">
                            KSh {((item.product.price || 0) * item.quantity).toLocaleString()}
                          </p>
                          {item.quantity > 1 && (
                            <p className="text-[10px] text-muted-foreground">
                              KSh {(item.product.price || 0).toLocaleString()} ea
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="border-t pt-4 space-y-3 mt-auto">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full text-xs">
                        <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                        Clear Cart
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Clear Shopping Cart?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will remove all {state.itemCount} item{state.itemCount !== 1 ? 's' : ''} from your cart.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={clearCart} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Clear Cart
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-semibold">KSh {subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Delivery</span>
                      <span className="text-primary font-semibold">FREE</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>KSh {subtotal.toLocaleString()}</span>
                  </div>

                  <div className="space-y-2">
                    <CheckoutDialog />
                    <SheetClose asChild>
                      <Button variant="outline" className="w-full rounded-xl">
                        Continue Shopping
                      </Button>
                    </SheetClose>
                  </div>

                  <div className="text-center">
                    <p className="text-[10px] text-muted-foreground mb-1.5">We accept</p>
                    <div className="flex justify-center gap-1.5 text-[10px]">
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded-md font-semibold">M-Pesa</span>
                      <span className="px-2 py-1 bg-muted text-muted-foreground rounded-md font-semibold">Bank</span>
                      <span className="px-2 py-1 bg-muted text-muted-foreground rounded-md font-semibold">Card</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
