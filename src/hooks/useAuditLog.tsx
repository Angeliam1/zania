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
      const enhancedMetadata = {
        ...metadata,
        user_agent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        url: window.location.href,
      };

      await supabase
        .from('security_audit_logs')
        .insert({
          user_id: user.id,
          action,
          resource_type: resourceType,
          resource_id: resourceId,
          metadata: enhancedMetadata,
          user_agent: navigator.userAgent,
        });
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  };

  return { logSecurityEvent };
};