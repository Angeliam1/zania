import React, { useEffect } from 'react';
import { useSecurityValidation } from '@/hooks/useSecurityValidation';
import { useSecurityContext } from '@/components/Security/SecurityProvider';

interface SecurityEnhancerProps {
  children: React.ReactNode;
}

export const SecurityEnhancer = ({ children }: SecurityEnhancerProps) => {
  const { logSecurityEvent } = useSecurityContext();

  useEffect(() => {
    // Remove CSP conflicts - CSP is handled by useSecurityHeaders hook
    // Log security enhancement activation
    logSecurityEvent('security_enhancer_enabled', 'security', undefined, {
      environment: import.meta.env.MODE
    });

    // Prevent right-click context menu in production
    const handleContextMenu = (e: MouseEvent) => {
      if (process.env.NODE_ENV === 'production') {
        e.preventDefault();
      }
    };

    // Prevent F12 and other dev tools shortcuts in production
    const handleKeyDown = (e: KeyboardEvent) => {
      if (process.env.NODE_ENV === 'production') {
        if (
          e.key === 'F12' ||
          (e.ctrlKey && e.shiftKey && e.key === 'I') ||
          (e.ctrlKey && e.shiftKey && e.key === 'C') ||
          (e.ctrlKey && e.shiftKey && e.key === 'J') ||
          (e.ctrlKey && e.key === 'U')
        ) {
          e.preventDefault();
          logSecurityEvent('dev_tools_blocked', 'security', undefined, {
            key: e.key,
            ctrlKey: e.ctrlKey,
            shiftKey: e.shiftKey
          });
        }
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [logSecurityEvent]);

  return <>{children}</>;
};