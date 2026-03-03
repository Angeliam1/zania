import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

interface MembershipTier {
  id: string;
  name: string;
  min_points: number;
  discount_percent: number;
  benefits: string[];
  icon: string;
  color: string;
}

interface TierInfo extends MembershipTier {
  nextTier?: MembershipTier;
}

export const useLoyalty = () => {
  const { user } = useAuth();

  const { data: tiers } = useQuery({
    queryKey: ['membership-tiers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('membership_tiers')
        .select('*')
        .order('min_points', { ascending: true });
      if (error) throw error;
      return data as MembershipTier[];
    },
  });

  const { data: profile, isLoading } = useQuery({
    queryKey: ['loyalty-profile', user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('loyalty_points, referral_code')
        .eq('id', user!.id)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const points = profile?.loyalty_points ?? 0;
  const referralCode = profile?.referral_code;

  // Calculate current tier
  const currentTier = tiers
    ?.filter(t => points >= t.min_points)
    ?.sort((a, b) => b.min_points - a.min_points)?.[0];

  const nextTier = tiers
    ?.filter(t => t.min_points > points)
    ?.sort((a, b) => a.min_points - b.min_points)?.[0];

  const tier: TierInfo | undefined = currentTier
    ? { ...currentTier, nextTier }
    : undefined;

  return {
    points,
    tier,
    referralCode,
    tiers: tiers || [],
    isLoading,
  };
};
