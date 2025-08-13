
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Heart, Eye, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/hooks/useProducts';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const FeaturedProducts = () => {
  const { addItem } = useCart();
  const { featuredProducts: products, loading, error } = useProducts();

  const handleAddToCart = (product: any) => {
    addItem(product);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  if (loading) {
    return (
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Products</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Hand-picked products with the best value and quality for our customers
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="border border-gray-200 overflow-hidden">
                <CardContent className="p-0">
                  <div className="bg-gray-50 p-8 text-center h-40 animate-pulse"></div>
                  <div className="p-6 space-y-4">
                    <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
                    <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Products</h2>
            <p className="text-red-600">Error loading products: {error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4 font-heading">Featured Products</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Hand-picked products with the best value and quality for our customers
          </p>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-6">
            {products.map((product) => (
              <CarouselItem key={product.id} className="pl-6 md:basis-1/2 lg:basis-1/3">
                <Card className="group product-card-enhanced overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-0">
                     <div className="relative bg-muted p-8 h-56 flex items-center justify-center">
                       <div className="text-6xl group-hover:scale-110 transition-transform duration-300">📦</div>
                       
                       {/* Enhanced badges */}
                       <div className="absolute top-4 left-4 flex flex-col gap-2">
                         <Badge className="bg-primary text-primary-foreground text-xs font-semibold shadow-sm">
                           Featured
                         </Badge>
                         {product.originalPrice && (
                           <Badge className="bg-destructive text-destructive-foreground text-xs font-bold shadow-sm">
                             {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                           </Badge>
                         )}
                       </div>
                       
                       {!product.inStock && (
                         <Badge className="absolute top-4 left-4 bg-destructive text-destructive-foreground shadow-sm">
                           Out of Stock
                         </Badge>
                       )}
                       
                       <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300">
                         <Button size="sm" variant="secondary" className="p-2 h-8 w-8 bg-background/95 backdrop-blur-sm shadow-md">
                           <Heart className="w-4 h-4" />
                         </Button>
                       </div>
                       <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300">
                         <Button size="sm" variant="secondary" className="p-2 h-8 w-8 bg-background/95 backdrop-blur-sm shadow-md">
                           <Eye className="w-4 h-4" />
                         </Button>
                       </div>
                     </div>
                    
                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">{product.category}</p>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">{product.rating}</span>
                          <span className="text-xs text-muted-foreground">({product.reviews})</span>
                        </div>
                      </div>
                      
                      <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors font-heading leading-tight">
                        {product.name}
                      </h3>
                      
                       <div className="space-y-2">
                         <div className="flex items-center space-x-2">
                           <span className="text-2xl font-bold text-primary">
                             KSh {product.price.toLocaleString()}
                           </span>
                           {product.originalPrice && (
                             <span className="text-lg text-muted-foreground line-through">
                               KSh {product.originalPrice.toLocaleString()}
                             </span>
                           )}
                         </div>
                         {product.originalPrice && (
                           <div className="text-success font-semibold text-sm">
                             Save KSh {(product.originalPrice - product.price).toLocaleString()}
                           </div>
                         )}
                       </div>
                      
                      <Button 
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2.5 shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50" 
                        disabled={!product.inStock}
                        onClick={() => handleAddToCart(product)}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4 bg-background border-border hover:bg-muted" />
          <CarouselNext className="right-4 bg-background border-border hover:bg-muted" />
        </Carousel>
        
        <div className="text-center mt-12">
          <Link to="/products">
            <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground font-medium px-8 py-3 shadow-sm hover:shadow-md transition-all duration-200">
              View All Products
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
