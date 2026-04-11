import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ThumbsUp, ShieldCheck, MessageSquare } from 'lucide-react';
import { useProductReviews } from '@/hooks/useProductReviews';
import { useLanguage } from '@/context/LanguageContext';
import VerifiedReviewForm from './VerifiedReviewForm';

interface EnhancedReviewsListProps {
  productId: string;
  showForm?: boolean;
}

const EnhancedReviewsList: React.FC<EnhancedReviewsListProps> = ({ productId, showForm = true }) => {
  const { reviews, stats, loading, fetchReviews } = useProductReviews(productId);
  const { t } = useLanguage();
  const [showReviewForm, setShowReviewForm] = useState(false);

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'sm') => {
    const sizeClass = { sm: 'w-3 h-3', md: 'w-4 h-4', lg: 'w-5 h-5' }[size];
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`${sizeClass} ${i < Math.floor(rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
        ))}
      </div>
    );
  };

  const RatingDistribution = () => {
    const distribution = [5, 4, 3, 2, 1].map(star => ({
      star,
      count: reviews.filter(r => r.rating === star).length,
      percentage: reviews.length > 0 ? (reviews.filter(r => r.rating === star).length / reviews.length) * 100 : 0
    }));
    return (
      <div className="space-y-2">
        {distribution.map(({ star, count, percentage }) => (
          <div key={star} className="flex items-center gap-2 text-sm">
            <span className="w-2">{star}</span>
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <div className="flex-1 bg-muted rounded-full h-2">
              <div className="bg-amber-400 h-2 rounded-full transition-all duration-300" style={{ width: `${percentage}%` }} />
            </div>
            <span className="text-muted-foreground w-8">{count}</span>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <Card><CardContent className="p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
        <p className="mt-2 text-muted-foreground">{t('general.loading')}</p>
      </CardContent></Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MessageSquare className="w-5 h-5" /> Verified Reviews</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold text-foreground">{stats.avg_rating.toFixed(1)}</div>
              {renderStars(stats.avg_rating, 'lg')}
              <p className="text-muted-foreground">{stats.review_count} verified {stats.review_count === 1 ? 'review' : 'reviews'}</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Rating Distribution</h4>
              <RatingDistribution />
            </div>
          </div>
          {showForm && (
            <div className="pt-4 border-t">
              <Button onClick={() => setShowReviewForm(!showReviewForm)} className="w-full sm:w-auto">
                {showReviewForm ? 'Cancel' : 'Write a Review'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form */}
      {showReviewForm && (
        <Card>
          <CardHeader><CardTitle>Write a Review</CardTitle></CardHeader>
          <CardContent>
            <VerifiedReviewForm productId={productId} onSuccess={() => { setShowReviewForm(false); fetchReviews(); }} />
          </CardContent>
        </Card>
      )}

      {/* Reviews list */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No reviews yet. Be the first to review this product!</p>
          </CardContent></Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id} className="overflow-hidden">
              <CardContent className="p-6 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      {renderStars(review.rating, 'sm')}
                      <span className="text-sm font-medium">{review.rating}/5</span>
                      {review.verified_purchase && (
                        <Badge variant="secondary" className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                          <ShieldCheck className="w-3 h-3 mr-1" /> Verified Purchase
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(review.created_at).toLocaleDateString()}
                  </div>
                </div>

                {review.comment && (
                  <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default EnhancedReviewsList;
