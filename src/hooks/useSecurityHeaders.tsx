import { useEffect } from 'react';

export const useSecurityHeaders = () => {
  useEffect(() => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
    const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl).origin : '';
    const supabaseWsOrigin = supabaseOrigin.replace(/^http/, 'ws');

    // Add security headers via meta tags
    const addMetaTag = (name: string, content: string) => {
      const existing = document.querySelector(`meta[name="${name}"]`);
      if (existing) {
        existing.setAttribute('content', content);
      } else {
        const meta = document.createElement('meta');
        meta.name = name;
        meta.content = content;
        document.head.appendChild(meta);
      }
    };

    // Content Security Policy (best effort via meta tag)
    addMetaTag(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        `script-src 'self' ${supabaseOrigin}`,
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "img-src 'self' data: https: blob:",
        "font-src 'self' https://fonts.gstatic.com",
        `connect-src 'self' ${supabaseOrigin} ${supabaseWsOrigin}`,
        "frame-ancestors 'self'",
        "object-src 'none'",
        "base-uri 'self'",
      ].join('; ') + ';'
    );

    addMetaTag('X-Content-Type-Options', 'nosniff');
    addMetaTag('referrer', 'strict-origin-when-cross-origin');

    const handleLogout = () => {
      addMetaTag('Clear-Site-Data', '"cache", "cookies", "storage"');
    };

    window.addEventListener('logout', handleLogout);

    return () => {
      window.removeEventListener('logout', handleLogout);
    };
  }, []);

  const sanitizeInput = (input: string): string => {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      return ['http:', 'https:'].includes(urlObj.protocol);
    } catch {
      return false;
    }
  };

  const generateSecureToken = (): string => {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  };

  return {
    sanitizeInput,
    isValidUrl,
    generateSecureToken,
  };
};