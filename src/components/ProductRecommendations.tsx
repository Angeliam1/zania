import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, Sparkles, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { toast } from '@/hooks/use-toast';
import { Product } from '@/types';
import { Link } from 'react-router-dom';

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
  showTitle = true
}) => {
  const { user } = useAuth();
  const { addItem } = useCart();
  const { t } = useLanguage();
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [strategy, setStrategy] = useState<'ai-powered' | 'fallback'>('ai-powered');

  useEffect(() => {
    fetchRecommendations();
  }, [productId, category, user]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      
      console.log('Fetching AI recommendations...');
      
      // Call AI recommendations function
      const { data, error } = await supabase.functions.invoke('ai-recommendations', {
        body: {
          userId: user?.id,
          productId,
          category,
          userPreferences: {},
          limit: 6
        }
      });

      if (error) {
        console.error('Error calling AI recommendations:', error);
        await fetchFallbackRecommendations();
        return;
      }

      console.log('AI recommendations response:', data);
      
      if (data?.recommendations && data.recommendations.length > 0) {
        const transformedProducts: Product[] = data.recommendations.map(product => ({
          id: product.id,
          name: product.name,
          price: product.price,
          description: product.description || '',
          image: product.image_url || '/placeholder.svg',
          images: Array.isArray(product.images) ? product.images.map(String) : [],
          rating: 4.2,
          reviews: 42,
          category: product.category_id || 'Electronics',
          brand: 'Digital Den',
          inStock: product.stock_quantity > 0,
          originalPrice: product.price * 1.2,
          features: []
        }));
        setRecommendations(transformedProducts);
        setStrategy(data.strategy || 'ai-powered');
      } else {
        await fetchFallbackRecommendations();
      }

    } catch (error) {
      console.error('Error fetching recommendations:', error);
      await fetchFallbackRecommendations();
    } finally {
      setLoading(false);
    }
  };

  const fetchFallbackRecommendations = async () => {
    try {
      console.log('Using fallback recommendations...');
      
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_active', true);

      if (category) {
        query = query.eq('category_id', category);
      }

      if (productId) {
        query = query.neq('id', productId);
      }

      const { data, error } = await query
        .limit(6)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedFallback: Product[] = data?.map(product => ({
        id: product.id,
        name: product.name,
        price: product.price,
        description: product.description || '',
        image: product.image_url || '/placeholder.svg',
        images: Array.isArray(product.images) ? product.images.map(String) : [],
        rating: 4.2,
        reviews: 42,
        category: product.category_id || 'Electronics',
        brand: 'Digital Den',
        inStock: product.stock_quantity > 0,
        originalPrice: product.price * 1.2,
        features: []
      })) || [];
      
      setRecommendations(transformedFallback);
      setStrategy('fallback');
    } catch (error) {
      console.error('Error fetching fallback recommendations:', error);
      setRecommendations([]);
    }
  };

  const handleAddToCart = (product: Product) => {
    addItem(product);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-3 h-3 ${
              i < Math.floor(rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-muted-foreground/30'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-muted-foreground">Loading recommendations...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  const defaultTitle = strategy === 'ai-powered' 
    ? 'Recommended for You' 
    : 'You Might Also Like';

  return (
    <Card className="w-full">
      {showTitle && (
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {strategy === 'ai-powered' ? (
              <Sparkles className="w-5 h-5 text-primary" />
            ) : (
              <TrendingUp className="w-5 h-5" />
            )}
            {title || defaultTitle}
            {strategy === 'ai-powered' && (
              <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                AI Powered
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
      )}
      
      <CardContent className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.map((product) => (
            <Card 
              key={product.id} 
              className="group hover:shadow-lg transition-all duration-300 border-border/50"
            >
              <CardContent className="p-4">
                <Link to={`/products/${product.id}`}>
                  <div className="relative bg-muted rounded-lg p-4 mb-3 h-32 flex items-center justify-center group-hover:bg-muted/80 transition-colors overflow-hidden">
                    {product.image && product.image !== '/placeholder.svg' ? (
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-full h-full object-cover rounded-md"
                        onError={(e) => {
                          e.currentTarget.src = '/placeholder.svg';
                          e.currentTarget.className = 'text-4xl';
                          e.currentTarget.innerHTML = '📦';
                        }}
                      />
                    ) : (
                      <div className="text-4xl">📦</div>
                    )}
                    {product.originalPrice && product.price < product.originalPrice && (
                      <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs">
                        Sale
                      </Badge>
                    )}
                  </div>
                </Link>

                <div className="space-y-2">
                  <Link to={`/products/${product.id}`}>
                    <h4 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors group-hover:text-primary">
                      {product.name}
                    </h4>
                  </Link>
                  
                  <div className="flex items-center gap-1">
                    {renderStars(4.2)}
                    <span className="text-xs text-muted-foreground">(42)</span>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="font-bold text-primary">
                      KSh {product.price.toLocaleString()}
                    </div>
                    {product.originalPrice && product.price < product.originalPrice && (
                      <div className="text-xs text-muted-foreground line-through">
                        KSh {product.originalPrice.toLocaleString()}
                      </div>
                    )}
                  </div>
                  
                  <Button
                    size="sm"
                    onClick={() => handleAddToCart(product)}
                    className="w-full text-xs py-2"
                    disabled={!product.inStock}
                  >
                    <ShoppingCart className="w-3 h-3 mr-1" />
                    {product.inStock ? t('product.addToCart') : t('product.outOfStock')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductRecommendations;