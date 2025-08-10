import { useCallback } from 'react';
import DOMPurify from 'dompurify';

export const useSecurityValidation = () => {
  // Sanitize HTML content to prevent XSS
  const sanitizeHtml = useCallback((html: string): string => {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
      ALLOWED_ATTR: []
    });
  }, []);

  // Validate and sanitize text input
  const sanitizeInput = useCallback((input: string): string => {
    // Remove potentially dangerous characters
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .trim();
  }, []);

  // Validate email format
  const validateEmail = useCallback((email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) && email.length <= 254;
  }, []);

  // Validate phone number
  const validatePhone = useCallback((phone: string): boolean => {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,15}$/;
    return phoneRegex.test(phone);
  }, []);

  // Validate required fields
  const validateRequired = useCallback((value: any, fieldName: string): string | null => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return `${fieldName} is required`;
    }
    return null;
  }, []);

  // Validate string length
  const validateLength = useCallback((
    value: string, 
    min: number = 0, 
    max: number = 1000,
    fieldName: string = 'Field'
  ): string | null => {
    if (value.length < min) {
      return `${fieldName} must be at least ${min} characters`;
    }
    if (value.length > max) {
      return `${fieldName} must be no more than ${max} characters`;
    }
    return null;
  }, []);

  return {
    sanitizeHtml,
    sanitizeInput,
    validateEmail,
    validatePhone,
    validateRequired,
    validateLength
  };
};