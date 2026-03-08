import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export const useRateLimit = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const checkRateLimit = useCallback(async (
    action: string, 
    maxAttempts: number = 5, 
    windowMinutes: number = 60
  ): Promise<boolean> => {
    if (!user) return false;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase.rpc('check_rate_limit', {
        p_user_id: user.id,
        p_action: action,
        p_max_attempts: maxAttempts,
        p_window_minutes: windowMinutes
      });

      if (error) {
        console.error('Rate limit check failed:', error);
        return false;
      }

      return data || false;
    } catch (error) {
      console.error('Rate limit check error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  return { checkRateLimit, isLoading };
};