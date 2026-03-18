import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Product } from '@/types';
import MarketplaceProductCard from '@/components/Marketplace/MarketplaceProductCard';

interface ProductRecommendationsProps {
  productId?: string;
  category?: string;
  title?: string;
  showTitle?: boolean;
}

const ProductRecommendations: React.FC<ProductRecommendationsProps> = ({
  productId,
  category,
  title,
  showTitle = true,
}) => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [strategy, setStrategy] = useState<'ai-powered' | 'fallback'>('ai-powered');

  useEffect(() => {
    fetchRecommendations();
  }, [productId, category, user]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('ai-recommendations', {
        body: { userId: user?.id, productId, category, userPreferences: {}, limit: 8 },
      });

      if (error || !data?.recommendations?.length) {
        await fetchFallback();
        return;
      }

      setRecommendations(
        data.recommendations.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          description: p.description || '',
          image: p.image_url || '/placeholder.svg',
          images: Array.isArray(p.images) ? p.images.map(String) : [],
          rating: p.rating ?? 4.2,
          reviews: p.reviews_count ?? 0,
          category: p.category || 'Electronics',
          brand: p.brand || 'ZANIA',
          inStock: (p.stock_quantity ?? 0) > 0,
          originalPrice: p.original_price ?? undefined,
          features: [],
        }))
      );
      setStrategy(data.strategy || 'ai-powered');
    } catch {
      await fetchFallback();
    } finally {
      setLoading(false);
    }
  };

  const fetchFallback = async () => {
    try {
      let query = supabase.from('products').select('*').eq('is_active', true);
      if (category) query = query.eq('category', category);
      if (productId) query = query.neq('id', productId);

      const { data } = await query.limit(8).order('created_at', { ascending: false });

      setRecommendations(
        (data || []).map((p) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          description: p.description || '',
          image: p.image_url || p.image || '/placeholder.svg',
          images: p.image ? [p.image] : [],
          rating: p.rating ?? 4.2,
          reviews: p.reviews_count ?? 0,
          category: p.category || 'Electronics',
          brand: p.brand || 'ZANIA',
          inStock: (p.stock_quantity ?? 0) > 0,
          originalPrice: p.original_price ?? undefined,
          features: [],
        }))
      );
      setStrategy('fallback');
    } catch {
      setRecommendations([]);
    }
  };

  if (loading) {
    return (
      <div className="py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-64 bg-muted/40 animate-pulse rounded-sm" />
          ))}
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) return null;

  const defaultTitle = strategy === 'ai-powered' ? 'Recommended for You' : 'You Might Also Like';
  const Icon = strategy === 'ai-powered' ? Sparkles : TrendingUp;

  return (
    <div>
      {showTitle && (
        <div className="flex items-center gap-2 mb-3">
          <Icon className="w-4 h-4 text-accent" />
          <h2 className="text-sm font-bold text-foreground">{title || defaultTitle}</h2>
          {strategy === 'ai-powered' && (
            <span className="text-[10px] font-semibold bg-accent/10 text-accent px-1.5 py-0.5 rounded">AI</span>
          )}
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2">
        {recommendations.map((product) => (
          <MarketplaceProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductRecommendations;
