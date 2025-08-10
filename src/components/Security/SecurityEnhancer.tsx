import React, { useEffect } from 'react';
import { useSecurityValidation } from '@/hooks/useSecurityValidation';
import { useSecurityContext } from '@/components/Security/SecurityProvider';

interface SecurityEnhancerProps {
  children: React.ReactNode;
}

export const SecurityEnhancer = ({ children }: SecurityEnhancerProps) => {
  const { logSecurityEvent } = useSecurityContext();

  useEffect(() => {
    // Enhanced Content Security Policy
    const meta = document.createElement('meta');
    meta.httpEquiv = 'Content-Security-Policy';
    meta.content = `
      default-src 'self';
      script-src 'self' 'unsafe-eval' https://xssrdsymtqxzynnjsyhz.supabase.co;
      style-src 'self' 'unsafe-inline';
      img-src 'self' data: https: blob:;
      font-src 'self' data:;
      connect-src 'self' https://xssrdsymtqxzynnjsyhz.supabase.co wss://xssrdsymtqxzynnjsyhz.supabase.co;
      media-src 'self' blob:;
      object-src 'none';
      frame-ancestors 'none';
      form-action 'self';
      base-uri 'self';
    `.replace(/\s+/g, ' ').trim();
    
    document.head.appendChild(meta);

    // Log CSP implementation
    logSecurityEvent('csp_enabled', 'security', undefined, {
      csp_policy: meta.content
    });

    // Set security headers via meta tags
    const headers = [
      { name: 'X-Content-Type-Options', content: 'nosniff' },
      { name: 'X-Frame-Options', content: 'DENY' },
      { name: 'X-XSS-Protection', content: '1; mode=block' },
      { name: 'Referrer-Policy', content: 'strict-origin-when-cross-origin' },
      { name: 'Permissions-Policy', content: 'camera=(), microphone=(), geolocation=(), payment=()' }
    ];

    headers.forEach(header => {
      const meta = document.createElement('meta');
      meta.httpEquiv = header.name;
      meta.content = header.content;
      document.head.appendChild(meta);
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