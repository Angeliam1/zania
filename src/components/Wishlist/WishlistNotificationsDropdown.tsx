import React from 'react';
import { Bell, TrendingDown, Package, X, Check, CheckCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useWishlistNotifications, WishlistNotification } from '@/hooks/useWishlistNotifications';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

const NotificationItem = ({ 
  notification, 
  onMarkAsRead, 
  onDismiss,
  onAddToCart 
}: { 
  notification: WishlistNotification;
  onMarkAsRead: () => void;
  onDismiss: () => void;
  onAddToCart: () => void;
}) => {
  const isPriceDrop = notification.notification_type === 'price_drop';
  const savings = isPriceDrop && notification.original_price && notification.new_price 
    ? notification.original_price - notification.new_price 
    : 0;
  const savingsPercent = isPriceDrop && notification.original_price 
    ? Math.round((savings / notification.original_price) * 100) 
    : 0;

  return (
    <div className={`p-3 border-b last:border-b-0 ${notification.is_read ? 'bg-background' : 'bg-primary/5'}`}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-full ${isPriceDrop ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
          {isPriceDrop ? <TrendingDown className="h-4 w-4" /> : <Package className="h-4 w-4" />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate">
              {notification.product?.name || 'Product'}
            </span>
            {!notification.is_read && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0">New</Badge>
            )}
          </div>
          
          {isPriceDrop ? (
            <p className="text-sm text-muted-foreground mt-0.5">
              Price dropped from <span className="line-through">KSh {notification.original_price?.toLocaleString()}</span>
              {' '}to <span className="text-green-600 font-medium">KSh {notification.new_price?.toLocaleString()}</span>
              {savingsPercent > 0 && (
                <Badge variant="outline" className="ml-2 text-green-600 border-green-200">
                  -{savingsPercent}%
                </Badge>
              )}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground mt-0.5">
              This item is <span className="text-blue-600 font-medium">back in stock</span>!
            </p>
          )}
          
          <div className="flex items-center gap-2 mt-2">
            <Button 
              size="sm" 
              variant="default" 
              className="h-7 text-xs"
              onClick={onAddToCart}
            >
              Add to Cart
            </Button>
            {!notification.is_read && (
              <Button 
                size="sm" 
                variant="ghost" 
                className="h-7 text-xs"
                onClick={onMarkAsRead}
              >
                <Check className="h-3 w-3 mr-1" />
                Mark Read
              </Button>
            )}
            <Button 
              size="sm" 
              variant="ghost" 
              className="h-7 text-xs text-muted-foreground"
              onClick={onDismiss}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground mt-1">
            {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
          </p>
        </div>
      </div>
    </div>
  );
};

const WishlistNotificationsDropdown = () => {
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    dismissNotification,
    clearAllNotifications 
  } = useWishlistNotifications();
  const { addItem } = useCart();

  const handleAddToCart = (notification: WishlistNotification) => {
    if (!notification.product) return;
    
    addItem({
      id: notification.product.id,
      name: notification.product.name,
      price: notification.product.price,
      image: notification.product.image_url || '/placeholder.svg',
    } as any);
    
    toast({
      title: 'Added to cart',
      description: `${notification.product.name} has been added to your cart.`,
    });
    
    // Mark as read after adding to cart
    if (!notification.is_read) {
      markAsRead(notification.id);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              variant="destructive"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-96">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Wishlist Alerts</span>
          {notifications.length > 0 && (
            <div className="flex gap-1">
              {unreadCount > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 text-xs"
                  onClick={() => markAllAsRead()}
                >
                  <CheckCheck className="h-3 w-3 mr-1" />
                  Read All
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 text-xs text-muted-foreground"
                onClick={() => clearAllNotifications()}
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Clear
              </Button>
            </div>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <ScrollArea className="max-h-[400px]">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No notifications yet</p>
              <p className="text-xs mt-1">
                Add items to your wishlist to get alerts when prices drop or items come back in stock!
              </p>
            </div>
          ) : (
            notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onMarkAsRead={() => markAsRead(notification.id)}
                onDismiss={() => dismissNotification(notification.id)}
                onAddToCart={() => handleAddToCart(notification)}
              />
            ))
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default WishlistNotificationsDropdown;
