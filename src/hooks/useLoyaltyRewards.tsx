import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

const POINTS_PER_KSH = 1; // 1 point per KSh spent
const TIER_THRESHOLDS = [
  { name: 'Bronze', min: 0 },
  { name: 'Silver', min: 500 },
  { name: 'Gold', min: 2000 },
  { name: 'Platinum', min: 5000 },
];

export const useLoyaltyRewards = () => {
  const { user } = useAuth();

  const awardPointsForPurchase = useCallback(async (orderTotal: number, orderNumber: string) => {
    if (!user?.id) return;

    const pointsEarned = Math.floor(orderTotal * POINTS_PER_KSH / 100); // 1 point per 100 KSh
    if (pointsEarned <= 0) return;

    try {
      // Get current points
      const { data: profile, error: fetchErr } = await supabase
        .from('profiles')
        .select('loyalty_points')
        .eq('id', user.id)
        .single();

      if (fetchErr) throw fetchErr;

      const currentPoints = profile?.loyalty_points ?? 0;
      const newPoints = currentPoints + pointsEarned;

      // Update points
      const { error: updateErr } = await supabase
        .from('profiles')
        .update({ loyalty_points: newPoints })
        .eq('id', user.id);

      if (updateErr) throw updateErr;

      // Check tier upgrade
      const oldTier = TIER_THRESHOLDS.filter(t => currentPoints >= t.min).pop();
      const newTier = TIER_THRESHOLDS.filter(t => newPoints >= t.min).pop();

      if (newTier && oldTier && newTier.name !== oldTier.name) {
        // Notify tier upgrade
        await supabase.from('notifications').insert({
          user_id: user.id,
          title: `🎉 Upgraded to ${newTier.name}!`,
          message: `Congratulations! You've been upgraded to ${newTier.name} tier with ${newPoints} points. Enjoy exclusive benefits!`,
          type: 'loyalty',
          action_url: '/profile',
        });

        toast({
          title: `🎉 Tier Upgrade: ${newTier.name}!`,
          description: `You earned ${pointsEarned} points and upgraded to ${newTier.name} tier!`,
        });
      } else {
        toast({
          title: `+${pointsEarned} Loyalty Points! ⭐`,
          description: `You now have ${newPoints} points. ${newTier?.name || 'Bronze'} member.`,
        });
      }

      return { pointsEarned, newTotal: newPoints, tier: newTier?.name };
    } catch (err) {
      console.error('Failed to award loyalty points:', err);
    }
  }, [user]);

  const getMembershipDiscount = useCallback(async (): Promise<number> => {
    if (!user?.id) return 0;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('loyalty_points')
        .eq('id', user.id)
        .single();

      const points = profile?.loyalty_points ?? 0;

      // Fetch membership tiers to get discount
      const { data: tiers } = await supabase
        .from('membership_tiers')
        .select('min_points, discount_percent')
        .order('min_points', { ascending: false });

      if (!tiers) return 0;

      const activeTier = tiers.find(t => points >= (t.min_points ?? 0));
      return activeTier?.discount_percent ?? 0;
    } catch {
      return 0;
    }
  }, [user]);

  return { awardPointsForPurchase, getMembershipDiscount };
};
