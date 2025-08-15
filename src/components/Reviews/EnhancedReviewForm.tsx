import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Star } from 'lucide-react';
import { useReviews } from '@/hooks/useReviews';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useSecurityValidation } from '@/hooks/useSecurityValidation';
import { useRateLimit } from '@/hooks/useRateLimit';
import { toast } from '@/hooks/use-toast';

interface EnhancedReviewFormProps {
  productId: string;
  onSuccess?: () => void;
}

const EnhancedReviewForm: React.FC<EnhancedReviewFormProps> = ({ 
  productId, 
  onSuccess 
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { addReview } = useReviews(productId);
  const { validateReviewContent, sanitizeInput } = useSecurityValidation();
  const { checkRateLimit } = useRateLimit();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: t('general.error'),
        description: 'Please sign in to write a review',
        variant: 'destructive'
      });
      return;
    }

    if (rating === 0) {
      toast({
        title: t('general.error'),
        description: 'Please select a rating',
        variant: 'destructive'
      });
      return;
    }

    // Rate limiting check
    const rateLimitPassed = await checkRateLimit('review_submission', 3, 60);
    if (!rateLimitPassed) {
      toast({
        title: "Rate Limited",
        description: "You can only submit 3 reviews per hour. Please try again later.",
        variant: 'destructive'
      });
      return;
    }

    // Sanitize inputs
    const sanitizedTitle = sanitizeInput(title.trim());
    const sanitizedComment = sanitizeInput(comment.trim());

    // Validate content for spam/malicious content
    const contentErrors = validateReviewContent(sanitizedTitle, sanitizedComment, rating);
    if (contentErrors.length > 0) {
      setValidationErrors(contentErrors);
      toast({
        title: "Validation Error",
        description: contentErrors[0],
        variant: 'destructive'
      });
      return;
    }

    try {
      setIsSubmitting(true);
      setValidationErrors([]);
      
      await addReview({
        rating,
        title: sanitizedTitle || undefined,
        comment: sanitizedComment || undefined,
      });

      toast({
        title: "Review Submitted",
        description: "Thank you for your review!",
      });

      // Reset form
      setRating(0);
      setTitle('');
      setComment('');
      
      onSuccess?.();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit review",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Rating Selection */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          {t('reviews.rating')} *
        </label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className="p-1 rounded hover:scale-110 transition-transform"
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              onClick={() => setRating(star)}
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  star <= (hoveredRating || rating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-muted-foreground/30 hover:text-yellow-400/50'
                }`}
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="ml-2 text-sm text-muted-foreground">
              {rating}/5 stars
            </span>
          )}
        </div>
      </div>

      {/* Review Title */}
      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium text-foreground">
          Review Title (Optional)
        </label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Summarize your experience..."
          maxLength={100}
        />
        {validationErrors.length > 0 && (
          <div className="text-xs text-destructive">
            {validationErrors.join(', ')}
          </div>
        )}
      </div>

      {/* Review Comment */}
      <div className="space-y-2">
        <label htmlFor="comment" className="text-sm font-medium text-foreground">
          {t('reviews.comment')} (Optional)
        </label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your thoughts about this product..."
          rows={4}
          maxLength={1000}
        />
        <div className="text-xs text-muted-foreground text-right">
          {comment.length}/1000 characters
        </div>
      </div>

      {/* Submit Button */}
      <Button 
        type="submit" 
        disabled={isSubmitting || rating === 0}
        className="w-full"
      >
        {isSubmitting ? t('general.loading') : t('reviews.submit')}
      </Button>
    </form>
  );
};

export default EnhancedReviewForm;