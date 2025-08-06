import React, { createContext, useContext, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAuditLog } from '@/hooks/useAuditLog';

interface SecurityContextType {
  logSecurityEvent: (action: string, resourceType: string, resourceId?: string, metadata?: Record<string, any>) => Promise<void>;
}

const SecurityContext = createContext<SecurityContextType>({
  logSecurityEvent: async () => {},
});

export const useSecurityContext = () => useContext(SecurityContext);

interface SecurityProviderProps {
  children: React.ReactNode;
}

export const SecurityProvider = ({ children }: SecurityProviderProps) => {
  const { user } = useAuth();
  const { logSecurityEvent } = useAuditLog();

  useEffect(() => {
    // Log session start
    if (user) {
      logSecurityEvent('session_start', 'authentication', user.id, {
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
      });
    }

    // Log session end on page unload
    const handleBeforeUnload = () => {
      if (user) {
        navigator.sendBeacon('/api/log-security-event', JSON.stringify({
          action: 'session_end',
          resourceType: 'authentication',
          resourceId: user.id,
          metadata: {
            timestamp: new Date().toISOString(),
          }
        }));
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [user, logSecurityEvent]);

  // Enhanced security logging function
  const enhancedLogSecurityEvent = async (
    action: string,
    resourceType: string,
    resourceId?: string,
    metadata?: Record<string, any>
  ) => {
    const enhancedMetadata = {
      ...metadata,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      referrer: document.referrer,
    };

    await logSecurityEvent(action, resourceType, resourceId, enhancedMetadata);
  };

  return (
    <SecurityContext.Provider value={{ logSecurityEvent: enhancedLogSecurityEvent }}>
      {children}
    </SecurityContext.Provider>
  );
};