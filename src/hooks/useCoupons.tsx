import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';

interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_uses: number | null;
  current_uses: number;
  is_active: boolean;
  starts_at: string;
  expires_at: string | null;
  created_at: string;
}

interface CouponValidation {
  valid: boolean;
  error?: string;
  coupon_id?: string;
  discount_type?: 'percentage' | 'fixed';
  discount_value?: number;
  description?: string;
}

export const useCoupons = () => {
  const queryClient = useQueryClient();

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['coupons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Coupon[];
    },
  });

  const createCoupon = useMutation({
    mutationFn: async (coupon: Omit<Coupon, 'id' | 'current_uses' | 'created_at'>) => {
      const { description, starts_at, ...rest } = coupon;
      const { data, error } = await supabase
        .from('coupons')
        .insert([{ ...rest, code: rest.code.toUpperCase(), description, starts_at } as any])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast({ title: 'Coupon created successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to create coupon', description: error.message, variant: 'destructive' });
    },
  });

  const updateCoupon = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Coupon> & { id: string }) => {
      const { data, error } = await supabase
        .from('coupons')
        .update(updates as any)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast({ title: 'Coupon updated successfully' });
    },
  });

  const deleteCoupon = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('coupons').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast({ title: 'Coupon deleted successfully' });
    },
  });

  const validateCoupon = async (code: string, orderTotal: number): Promise<CouponValidation> => {
    const { data, error } = await supabase.rpc('validate_coupon', {
      p_code: code.toUpperCase(),
      p_order_amount: orderTotal,
    });

    if (error) {
      return { valid: false, error: error.message };
    }

    return data as unknown as CouponValidation;
  };

  const calculateDiscount = (validation: CouponValidation, orderTotal: number): number => {
    if (!validation.valid) return 0;
    
    if (validation.discount_type === 'percentage') {
      return (orderTotal * validation.discount_value!) / 100;
    }
    return Math.min(validation.discount_value!, orderTotal);
  };

  return {
    coupons,
    isLoading,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    validateCoupon,
    calculateDiscount,
  };
};
