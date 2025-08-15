import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Clock, Package, Truck, CheckCircle, X, AlertCircle } from 'lucide-react';

interface OrderStatusBadgeProps {
  status: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ 
  status, 
  showIcon = false, 
  size = 'md' 
}) => {
  const getStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return {
          label: 'Pending',
          className: 'bg-warning/10 text-warning hover:bg-warning/20',
          icon: Clock
        };
      case 'confirmed':
        return {
          label: 'Confirmed',
          className: 'bg-info/10 text-info hover:bg-info/20',
          icon: CheckCircle
        };
      case 'processing':
        return {
          label: 'Processing',
          className: 'bg-primary/10 text-primary hover:bg-primary/20',
          icon: Package
        };
      case 'shipped':
        return {
          label: 'Shipped',
          className: 'bg-secondary/10 text-secondary hover:bg-secondary/20',
          icon: Truck
        };
      case 'delivered':
        return {
          label: 'Delivered',
          className: 'bg-success/10 text-success hover:bg-success/20',
          icon: CheckCircle
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          className: 'bg-destructive/10 text-destructive hover:bg-destructive/20',
          icon: X
        };
      default:
        return {
          label: status,
          className: 'bg-muted/10 text-muted-foreground hover:bg-muted/20',
          icon: AlertCircle
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;
  
  const sizeClass = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-2.5 py-1.5', 
    lg: 'text-base px-3 py-2'
  }[size];

  return (
    <Badge className={`${config.className} ${sizeClass} font-medium`}>
      {showIcon && <Icon className="w-3 h-3 mr-1" />}
      {config.label}
    </Badge>
  );
};

export default OrderStatusBadge;