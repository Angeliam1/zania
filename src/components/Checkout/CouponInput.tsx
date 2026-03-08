import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tag, X, Loader2, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface CouponInputProps {
  orderTotal: number;
  onApply: (discount: number, couponId: string) => void;
  onRemove: () => void;
  appliedCoupon: { id: string; code: string; discount: number } | null;
}

// Offline coupon codes — add your promo codes here
const OFFLINE_COUPONS: Record<string, { discount_type: 'percentage' | 'fixed'; discount_value: number; min_order: number; description: string }> = {
  'WELCOME10': { discount_type: 'percentage', discount_value: 10, min_order: 500, description: '10% off your order' },
  'SAVE500': { discount_type: 'fixed', discount_value: 500, min_order: 3000, description: 'KSh 500 off' },
  'DIGITALDEN': { discount_type: 'percentage', discount_value: 5, min_order: 0, description: '5% off everything' },
};

export const CouponInput = ({ orderTotal, onApply, onRemove, appliedCoupon }: CouponInputProps) => {
  const [code, setCode] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const handleApply = () => {
    if (!code.trim()) return;

    setIsValidating(true);

    setTimeout(() => {
      const coupon = OFFLINE_COUPONS[code.toUpperCase()];

      if (!coupon) {
        toast({ title: 'Invalid coupon', description: 'This promo code is not valid.', variant: 'destructive' });
        setIsValidating(false);
        return;
      }

      if (orderTotal < coupon.min_order) {
        toast({ title: 'Minimum not met', description: `Minimum order: KSh ${coupon.min_order.toLocaleString()}`, variant: 'destructive' });
        setIsValidating(false);
        return;
      }

      const discount = coupon.discount_type === 'percentage'
        ? Math.round(orderTotal * coupon.discount_value / 100)
        : coupon.discount_value;

      onApply(discount, code.toUpperCase());
      toast({ title: 'Coupon applied!', description: coupon.description || `You saved KSh ${discount.toLocaleString()}` });
      setCode('');
      setIsValidating(false);
    }, 400);
  };

  if (appliedCoupon) {
    return (
      <div className="flex items-center justify-between p-3 bg-primary/5 border border-primary/20 rounded-lg">
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">{appliedCoupon.code}</span>
          <span className="text-sm text-primary/70">-KSh {appliedCoupon.discount.toLocaleString()}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={onRemove} className="h-8 w-8 p-0 text-primary hover:text-destructive">
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Enter promo code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="pl-10"
          onKeyDown={(e) => e.key === 'Enter' && handleApply()}
        />
      </div>
      <Button onClick={handleApply} disabled={!code.trim() || isValidating} variant="outline">
        {isValidating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
      </Button>
    </div>
  );
};
