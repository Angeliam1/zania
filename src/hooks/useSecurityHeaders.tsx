import { useEffect } from 'react';

export const useSecurityHeaders = () => {
  useEffect(() => {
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

    // Content Security Policy (stricter)
    addMetaTag('Content-Security-Policy', 
      "default-src 'self'; " +
      "script-src 'self' 'strict-dynamic' https://xssrdsymtqxzynnjsyhz.supabase.co https://cdn.jsdelivr.net https://unpkg.com; " +
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "img-src 'self' data: https: blob:; " +
      "font-src 'self' https://fonts.gstatic.com; " +
      "connect-src 'self' https://xssrdsymtqxzynnjsyhz.supabase.co wss://xssrdsymtqxzynnjsyhz.supabase.co; " +
      "frame-ancestors 'self'; " +
      "object-src 'none';"
    );

    // X-Frame-Options
    addMetaTag('X-Frame-Options', 'DENY');

    // X-Content-Type-Options
    addMetaTag('X-Content-Type-Options', 'nosniff');

    // Referrer Policy
    addMetaTag('referrer', 'strict-origin-when-cross-origin');

    // Permissions Policy
    addMetaTag('Permissions-Policy', 
      'camera=(), microphone=(), geolocation=(), interest-cohort=()'
    );

    // Clear-Site-Data on logout
    const handleLogout = () => {
      addMetaTag('Clear-Site-Data', '"cache", "cookies", "storage"');
    };

    // Listen for logout events
    window.addEventListener('logout', handleLogout);

    return () => {
      window.removeEventListener('logout', handleLogout);
    };
  }, []);

  // Function to sanitize user input
  const sanitizeInput = (input: string): string => {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  };

  // Function to validate URLs
  const isValidUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      return ['http:', 'https:'].includes(urlObj.protocol);
    } catch {
      return false;
    }
  };

  // Function to generate secure random tokens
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