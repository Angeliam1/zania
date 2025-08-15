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

  // Enhanced input sanitization with SQL injection protection
  const sanitizeInput = useCallback((input: string): string => {
    if (!input) return '';
    
    // Remove potentially dangerous characters and SQL injection patterns
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/('|(\\)|;|--|\||\*|%|_)/g, '') // Basic SQL injection prevention
      .replace(/(\b(union|select|insert|update|delete|drop|create|alter|exec|execute)\b)/gi, '') // SQL keywords
      .trim()
      .slice(0, 1000); // Limit length
  }, []);

  // Validate business/financial data
  const validateBusinessData = useCallback((data: {
    businessName?: string;
    taxId?: string;
    email?: string;
    phone?: string;
  }): string[] => {
    const errors: string[] = [];
    
    if (data.businessName) {
      if (data.businessName.length < 2) errors.push('Business name must be at least 2 characters');
      if (data.businessName.length > 100) errors.push('Business name must be less than 100 characters');
      if (!/^[a-zA-Z0-9\s\-&.]+$/.test(data.businessName)) {
        errors.push('Business name contains invalid characters');
      }
    }
    
    if (data.taxId && !/^[\w\-]+$/.test(data.taxId)) {
      errors.push('Tax ID contains invalid characters');
    }
    
    if (data.email && !validateEmail(data.email)) {
      errors.push('Invalid email format');
    }
    
    if (data.phone && !validatePhone(data.phone)) {
      errors.push('Invalid phone number format');
    }
    
    return errors;
  }, []);

  // Validate financial amounts
  const validateAmount = useCallback((amount: number | string, fieldName: string = 'Amount'): string | null => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    if (isNaN(numAmount)) return `${fieldName} must be a valid number`;
    if (numAmount < 0) return `${fieldName} cannot be negative`;
    if (numAmount > 999999999) return `${fieldName} is too large`;
    
    return null;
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

  // Validate user review content
  const validateReviewContent = useCallback((title: string, comment: string, rating: number): string[] => {
    const errors: string[] = [];
    
    if (title && title.length > 100) errors.push('Review title must be less than 100 characters');
    if (comment && comment.length > 1000) errors.push('Review comment must be less than 1000 characters');
    if (rating < 1 || rating > 5) errors.push('Rating must be between 1 and 5');
    
    // Check for spam patterns
    const spamPatterns = [
      /(.)\1{4,}/g, // Repeated characters
      /(http|www)/gi, // URLs
      /(\d{3,})/g // Long numbers
    ];
    
    const fullText = `${title} ${comment}`;
    spamPatterns.forEach(pattern => {
      if (pattern.test(fullText)) {
        errors.push('Content appears to be spam or invalid');
      }
    });
    
    return errors;
  }, []);

  // Comprehensive form validation function
  const validateForm = useCallback((formData: Record<string, any>, rules: Record<string, any>): { isValid: boolean; errors: Record<string, string> } => {
    const errors: Record<string, string> = {};
    
    Object.keys(rules).forEach(field => {
      const value = formData[field];
      const rule = rules[field];
      
      // Check required
      if (rule.required) {
        const requiredError = validateRequired(value, rule.label || field);
        if (requiredError) {
          errors[field] = requiredError;
          return;
        }
      }
      
      // Skip further validation if field is empty and not required
      if (!value) return;
      
      // Sanitize input
      const sanitizedValue = typeof value === 'string' ? sanitizeInput(value) : value;
      formData[field] = sanitizedValue;
      
      // Check length
      if (rule.minLength || rule.maxLength) {
        const lengthError = validateLength(
          sanitizedValue,
          rule.minLength || 0,
          rule.maxLength || 1000,
          rule.label || field
        );
        if (lengthError) errors[field] = lengthError;
      }
      
      // Check email
      if (rule.type === 'email' && !validateEmail(sanitizedValue)) {
        errors[field] = `${rule.label || field} must be a valid email`;
      }
      
      // Check phone
      if (rule.type === 'phone' && !validatePhone(sanitizedValue)) {
        errors[field] = `${rule.label || field} must be a valid phone number`;
      }
      
      // Check amount
      if (rule.type === 'amount') {
        const amountError = validateAmount(sanitizedValue, rule.label || field);
        if (amountError) errors[field] = amountError;
      }
    });
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }, [sanitizeInput, validateRequired, validateLength, validateEmail, validatePhone, validateAmount]);

  return {
    sanitizeHtml,
    sanitizeInput,
    validateEmail,
    validatePhone,
    validateRequired,
    validateLength,
    validateBusinessData,
    validateAmount,
    validateReviewContent,
    validateForm
  };
};