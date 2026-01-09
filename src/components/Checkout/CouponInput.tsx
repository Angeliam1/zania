import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tag, X, Loader2, Check } from 'lucide-react';
import { useCoupons } from '@/hooks/useCoupons';
import { toast } from '@/hooks/use-toast';

interface CouponInputProps {
  orderTotal: number;
  onApply: (discount: number, couponId: string) => void;
  onRemove: () => void;
  appliedCoupon: { id: string; code: string; discount: number } | null;
}

export const CouponInput = ({ orderTotal, onApply, onRemove, appliedCoupon }: CouponInputProps) => {
  const [code, setCode] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const { validateCoupon, calculateDiscount } = useCoupons();

  const handleApply = async () => {
    if (!code.trim()) return;
    
    setIsValidating(true);
    try {
      const validation = await validateCoupon(code, orderTotal);
      
      if (validation.valid) {
        const discount = calculateDiscount(validation, orderTotal);
        onApply(discount, validation.coupon_id!);
        toast({
          title: 'Coupon applied!',
          description: validation.description || `You saved KSh ${discount.toLocaleString()}`,
        });
        setCode('');
      } else {
        toast({
          title: 'Invalid coupon',
          description: validation.error,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error validating coupon',
        variant: 'destructive',
      });
    } finally {
      setIsValidating(false);
    }
  };

  if (appliedCoupon) {
    return (
      <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-green-600" />
          <span className="text-sm font-medium text-green-700 dark:text-green-400">
            {appliedCoupon.code}
          </span>
          <span className="text-sm text-green-600 dark:text-green-500">
            -KSh {appliedCoupon.discount.toLocaleString()}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="h-8 w-8 p-0 text-green-600 hover:text-red-600"
        >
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
      <Button
        onClick={handleApply}
        disabled={!code.trim() || isValidating}
        variant="outline"
      >
        {isValidating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
      </Button>
    </div>
  );
};
