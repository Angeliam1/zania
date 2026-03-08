import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Star, Camera, X, Loader2 } from 'lucide-react';
import { useReviews } from '@/hooks/useReviews';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useSecurityValidation } from '@/hooks/useSecurityValidation';
import { useRateLimit } from '@/hooks/useRateLimit';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface EnhancedReviewFormProps {
  productId: string;
  onSuccess?: () => void;
}

const EnhancedReviewForm: React.FC<EnhancedReviewFormProps> = ({ productId, onSuccess }) => {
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
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (selectedImages.length + files.length > 5) {
      toast({ title: 'Max 5 images', description: 'You can upload up to 5 images per review.', variant: 'destructive' });
      return;
    }
    const validFiles = files.filter(f => f.size <= 5 * 1024 * 1024 && f.type.startsWith('image/'));
    if (validFiles.length < files.length) {
      toast({ title: 'Some files skipped', description: 'Images must be under 5MB.', variant: 'destructive' });
    }
    setSelectedImages(prev => [...prev, ...validFiles]);
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => setImagePreviews(prev => [...prev, e.target?.result as string]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (reviewId: string): Promise<string[]> => {
    const urls: string[] = [];
    for (const file of selectedImages) {
      const ext = file.name.split('.').pop();
      const path = `${user!.id}/${reviewId}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('review-images').upload(path, file);
      if (error) { console.error('Upload error:', error); continue; }
      const { data: urlData } = supabase.storage.from('review-images').getPublicUrl(path);
      urls.push(urlData.publicUrl);

      // Save to review_images table
      await supabase.from('review_images' as any).insert({
        review_id: reviewId,
        image_url: urlData.publicUrl,
        storage_path: path,
      });
    }
    return urls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast({ title: t('general.error'), description: 'Please sign in to write a review', variant: 'destructive' }); return; }
    if (rating === 0) { toast({ title: t('general.error'), description: 'Please select a rating', variant: 'destructive' }); return; }

    const rateLimitPassed = await checkRateLimit('review_submission', 3, 60);
    if (!rateLimitPassed) { toast({ title: "Rate Limited", description: "You can only submit 3 reviews per hour.", variant: 'destructive' }); return; }

    const sanitizedTitle = sanitizeInput(title.trim());
    const sanitizedComment = sanitizeInput(comment.trim());
    const contentErrors = validateReviewContent(sanitizedTitle, sanitizedComment, rating);
    if (contentErrors.length > 0) { setValidationErrors(contentErrors); toast({ title: "Validation Error", description: contentErrors[0], variant: 'destructive' }); return; }

    try {
      setIsSubmitting(true);
      setValidationErrors([]);

      const reviewData = await addReview({
        rating,
        title: sanitizedTitle || undefined,
        comment: sanitizedComment || undefined,
      });

      // Upload images if any
      if (selectedImages.length > 0 && reviewData?.id) {
        await uploadImages(reviewData.id);
      }

      toast({ title: "Review Submitted", description: selectedImages.length > 0 ? `Thank you! ${selectedImages.length} photo(s) uploaded.` : "Thank you for your review!" });
      setRating(0); setTitle(''); setComment(''); setSelectedImages([]); setImagePreviews([]);
      onSuccess?.();
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to submit review", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Rating */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">{t('reviews.rating')} *</label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map(star => (
            <button key={star} type="button" className="p-1 rounded hover:scale-110 transition-transform"
              onMouseEnter={() => setHoveredRating(star)} onMouseLeave={() => setHoveredRating(0)} onClick={() => setRating(star)}>
              <Star className={`w-8 h-8 transition-colors ${star <= (hoveredRating || rating) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
            </button>
          ))}
          {rating > 0 && <span className="ml-2 text-sm text-muted-foreground">{rating}/5 stars</span>}
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium text-foreground">Review Title (Optional)</label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Summarize your experience..." maxLength={100} />
        {validationErrors.length > 0 && <div className="text-xs text-destructive">{validationErrors.join(', ')}</div>}
      </div>

      {/* Comment */}
      <div className="space-y-2">
        <label htmlFor="comment" className="text-sm font-medium text-foreground">{t('reviews.comment')} (Optional)</label>
        <Textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your thoughts..." rows={4} maxLength={1000} />
        <div className="text-xs text-muted-foreground text-right">{comment.length}/1000</div>
      </div>

      {/* Photo Upload */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground">Add Photos (Optional)</label>
        <div className="flex flex-wrap gap-3">
          {imagePreviews.map((preview, i) => (
            <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border group">
              <img src={preview} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
              <button type="button" onClick={() => removeImage(i)}
                className="absolute top-0.5 right-0.5 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          {selectedImages.length < 5 && (
            <button type="button" onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-lg border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center hover:border-primary/50 hover:bg-primary/5 transition-colors">
              <Camera className="h-5 w-5 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground mt-1">{selectedImages.length}/5</span>
            </button>
          )}
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageSelect} />
      </div>

      <Button type="submit" disabled={isSubmitting || rating === 0} className="w-full">
        {isSubmitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting...</> : t('reviews.submit')}
      </Button>
    </form>
  );
};

export default EnhancedReviewForm;
