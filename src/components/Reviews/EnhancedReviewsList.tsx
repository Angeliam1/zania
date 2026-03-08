import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ThumbsUp, CheckCircle, MessageSquare, Image as ImageIcon } from 'lucide-react';
import { useReviews } from '@/hooks/useReviews';
import { useLanguage } from '@/context/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import EnhancedReviewForm from './EnhancedReviewForm';

interface EnhancedReviewsListProps {
  productId: string;
  showForm?: boolean;
}

const EnhancedReviewsList: React.FC<EnhancedReviewsListProps> = ({ productId, showForm = true }) => {
  const { reviews, loading, fetchReviews } = useReviews(productId);
  const averageRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
  const totalReviews = reviews.length;
  const { t } = useLanguage();
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewImages, setReviewImages] = useState<Record<string, string[]>>({});
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Fetch images for all reviews
  useEffect(() => {
    const loadImages = async () => {
      if (reviews.length === 0) return;
      const reviewIds = reviews.map(r => r.id);
      const { data } = await supabase
        .from('review_images' as any)
        .select('review_id, image_url')
        .in('review_id', reviewIds);

      if (data) {
        const grouped: Record<string, string[]> = {};
        (data as any[]).forEach((img: any) => {
          if (!grouped[img.review_id]) grouped[img.review_id] = [];
          grouped[img.review_id].push(img.image_url);
        });
        setReviewImages(grouped);
      }
    };
    loadImages();
  }, [reviews]);

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'sm') => {
    const sizeClass = { sm: 'w-3 h-3', md: 'w-4 h-4', lg: 'w-5 h-5' }[size];
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`${sizeClass} ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
        ))}
      </div>
    );
  };

  const RatingDistribution = () => {
    const distribution = [5, 4, 3, 2, 1].map(star => ({
      star,
      count: reviews.filter(r => Math.floor(r.rating) === star).length,
      percentage: totalReviews > 0 ? (reviews.filter(r => Math.floor(r.rating) === star).length / totalReviews) * 100 : 0
    }));
    return (
      <div className="space-y-2">
        {distribution.map(({ star, count, percentage }) => (
          <div key={star} className="flex items-center gap-2 text-sm">
            <span className="w-2">{star}</span>
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <div className="flex-1 bg-muted rounded-full h-2">
              <div className="bg-yellow-400 h-2 rounded-full transition-all duration-300" style={{ width: `${percentage}%` }} />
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
      {/* Image lightbox */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
          <img src={selectedImage} alt="Review" className="max-w-full max-h-[90vh] rounded-lg object-contain" />
        </div>
      )}

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MessageSquare className="w-5 h-5" /> {t('reviews.title')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold text-foreground">{averageRating.toFixed(1)}</div>
              {renderStars(averageRating, 'lg')}
              <p className="text-muted-foreground">{totalReviews} {totalReviews === 1 ? t('product.review') : t('product.reviews')}</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">{t('product.rating')} Distribution</h4>
              <RatingDistribution />
            </div>
          </div>
          {showForm && (
            <div className="pt-4 border-t">
              <Button onClick={() => setShowReviewForm(!showReviewForm)} className="w-full sm:w-auto">
                {showReviewForm ? t('general.cancel') : t('reviews.write')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form */}
      {showReviewForm && (
        <Card>
          <CardHeader><CardTitle>{t('reviews.write')}</CardTitle></CardHeader>
          <CardContent>
            <EnhancedReviewForm productId={productId} onSuccess={() => { setShowReviewForm(false); fetchReviews(); }} />
          </CardContent>
        </Card>
      )}

      {/* Reviews */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No reviews yet. Be the first to review this product!</p>
          </CardContent></Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id} className="overflow-hidden">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {renderStars(review.rating, 'sm')}
                      <span className="text-sm font-medium">{review.rating}/5</span>
                      {review.verified_purchase && (
                        <Badge variant="secondary" className="text-xs bg-success/10 text-success border-success/20">
                          <CheckCircle className="w-3 h-3 mr-1" /> {t('reviews.verified')}
                        </Badge>
                      )}
                    </div>
                    {review.title && <h4 className="font-semibold text-foreground">{review.title}</h4>}
                  </div>
                  <div className="text-sm text-muted-foreground text-right">
                    <div>Customer</div>
                    <div>{new Date(review.created_at).toLocaleDateString()}</div>
                  </div>
                </div>

                {review.comment && <div className="text-muted-foreground leading-relaxed">{review.comment}</div>}

                {/* Review Photos */}
                {reviewImages[review.id] && reviewImages[review.id].length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {reviewImages[review.id].map((url, i) => (
                      <button key={i} onClick={() => setSelectedImage(url)}
                        className="w-16 h-16 rounded-lg overflow-hidden border hover:ring-2 hover:ring-primary transition-all">
                        <img src={url} alt={`Review photo ${i + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                    <Badge variant="outline" className="self-center text-xs">
                      <ImageIcon className="w-3 h-3 mr-1" /> {reviewImages[review.id].length} photo{reviewImages[review.id].length > 1 ? 's' : ''}
                    </Badge>
                  </div>
                )}

                <div className="flex items-center gap-4 pt-2">
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <ThumbsUp className="w-4 h-4 mr-1" /> {t('reviews.helpful')} ({review.helpful_count || 0})
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default EnhancedReviewsList;
