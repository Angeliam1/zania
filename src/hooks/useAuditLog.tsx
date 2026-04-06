import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export const useAuditLog = () => {
  const { user } = useAuth();

  const logSecurityEvent = async (
    action: string,
    resourceType: string,
    resourceId?: string,
    metadata?: Record<string, any>
  ) => {
    if (!user) return;

    try {
      await supabase
        .from('audit_logs')
        .insert({
          user_id: user.id,
          action,
          entity_type: resourceType,
          entity_id: resourceId || null,
          new_values: metadata ? {
            ...metadata,
            timestamp: new Date().toISOString(),
            url: window.location.href,
          } : null,
          user_agent: navigator.userAgent,
        });
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  };

  return { logSecurityEvent };
};
