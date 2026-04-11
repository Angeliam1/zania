import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, Loader2, ShieldCheck } from 'lucide-react';
import { useProductReviews } from '@/hooks/useProductReviews';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

interface VerifiedReviewFormProps {
  productId: string;
  onSuccess?: () => void;
}

const VerifiedReviewForm: React.FC<VerifiedReviewFormProps> = ({ productId, onSuccess }) => {
  const { user } = useAuth();
  const { canReview, eligibleOrders, submitReview } = useProductReviews(productId);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="text-center py-6 bg-muted/30 rounded-xl border border-border/30">
        <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm font-medium text-foreground">Sign in to write a review</p>
        <p className="text-xs text-muted-foreground mt-1">Only verified buyers can review products</p>
      </div>
    );
  }

  if (!canReview) {
    return (
      <div className="text-center py-6 bg-muted/30 rounded-xl border border-border/30">
        <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm font-medium text-foreground">Only buyers can review this product</p>
        <p className="text-xs text-muted-foreground mt-1">Purchase this product to leave a verified review</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast({ title: 'Rating required', description: 'Please select a star rating.', variant: 'destructive' });
      return;
    }
    if (!selectedOrderId) {
      toast({ title: 'Order required', description: 'Please select which order this review is for.', variant: 'destructive' });
      return;
    }

    try {
      setIsSubmitting(true);
      await submitReview({
        order_id: selectedOrderId,
        rating,
        comment: comment.trim() || undefined,
      });
      toast({ title: 'Review submitted!', description: 'Thank you for your verified review.' });
      setRating(0);
      setComment('');
      setSelectedOrderId('');
      onSuccess?.();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to submit review',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
        <ShieldCheck className="w-4 h-4" />
        Verified Purchase Review
      </div>

      {/* Order selector */}
      {eligibleOrders.length > 1 ? (
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Select Order</label>
          <Select value={selectedOrderId} onValueChange={setSelectedOrderId}>
            <SelectTrigger><SelectValue placeholder="Choose order..." /></SelectTrigger>
            <SelectContent>
              {eligibleOrders.map(o => (
                <SelectItem key={o.id} value={o.id}>Order #{o.order_number}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        // Auto-select if only one eligible order
        <input type="hidden" value={eligibleOrders[0]?.id} ref={(el) => {
          if (el && !selectedOrderId && eligibleOrders[0]) setSelectedOrderId(eligibleOrders[0].id);
        }} />
      )}

      {/* Rating */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Rating *</label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              type="button"
              className="p-0.5 rounded hover:scale-110 transition-transform"
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              onClick={() => setRating(star)}
            >
              <Star className={`w-7 h-7 transition-colors ${
                star <= (hoveredRating || rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
              }`} />
            </button>
          ))}
          {rating > 0 && <span className="ml-2 text-sm text-muted-foreground">{rating}/5</span>}
        </div>
      </div>

      {/* Comment */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Comment (optional)</label>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience..."
          rows={3}
          maxLength={1000}
        />
        <div className="text-xs text-muted-foreground text-right">{comment.length}/1000</div>
      </div>

      <Button type="submit" disabled={isSubmitting || rating === 0} className="w-full">
        {isSubmitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting...</> : 'Submit Verified Review'}
      </Button>
    </form>
  );
};

export default VerifiedReviewForm;
