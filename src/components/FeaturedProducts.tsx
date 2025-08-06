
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
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Products</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Hand-picked products with the best value and quality for our customers
          </p>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-4">
            {products.map((product) => (
              <CarouselItem key={product.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                <Card className="group hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden">
                  <CardContent className="p-0">
                     <div className="relative bg-gray-50 p-8 text-center">
                       <div className="text-6xl mb-4">📦</div>
                       
                       {/* Multiple badges for better visibility */}
                       <div className="absolute top-4 left-4 flex flex-col gap-2">
                         <Badge variant="featured" className="text-xs">
                           Featured
                         </Badge>
                         {product.originalPrice && (
                           <Badge variant="sale" className="text-xs font-bold">
                             {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                           </Badge>
                         )}
                       </div>
                       
                       {!product.inStock && (
                         <Badge className="absolute top-4 left-4 bg-red-600">
                           Out of Stock
                         </Badge>
                       )}
                       
                       <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                         <Button size="sm" variant="ghost" className="p-2 h-8 w-8">
                           <Heart className="w-4 h-4" />
                         </Button>
                       </div>
                       <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                         <Button size="sm" variant="ghost" className="p-2 h-8 w-8">
                           <Eye className="w-4 h-4" />
                         </Button>
                       </div>
                     </div>
                    
                    <div className="p-6">
                      <p className="text-sm text-gray-500 mb-1">{product.category}</p>
                      <h3 className="font-semibold text-lg text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {product.name}
                      </h3>
                      
                      <div className="flex items-center mb-3">
                        <div className="flex items-center">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium ml-1">{product.rating}</span>
                        </div>
                        <span className="text-sm text-gray-500 ml-2">({product.reviews} reviews)</span>
                      </div>
                      
                       <div className="mb-4">
                         <div className="flex items-center space-x-2 mb-2">
                           <span className="text-2xl font-bold text-blue-600">
                             KSH {product.price.toLocaleString()}
                           </span>
                           {product.originalPrice && (
                             <span className="text-lg text-gray-500 line-through">
                               KSH {product.originalPrice.toLocaleString()}
                             </span>
                           )}
                         </div>
                         {product.originalPrice && (
                           <div className="text-green-600 font-bold text-sm">
                             You save KSH {(product.originalPrice - product.price).toLocaleString()}!
                           </div>
                         )}
                       </div>
                      
                      <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50" 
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
          <CarouselPrevious className="left-4" />
          <CarouselNext className="right-4" />
        </Carousel>
        
        <div className="text-center mt-12">
          <Link to="/products">
            <Button size="lg" variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white">
              View All Products
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
