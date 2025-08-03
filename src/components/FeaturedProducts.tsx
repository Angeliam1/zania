
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Heart, Eye, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { featuredProducts } from '@/data/products';
import { toast } from '@/hooks/use-toast';

const FeaturedProducts = () => {
  const products = [
    {
      id: 1,
      name: 'iPhone 15 Pro Max',
      price: 'KSH 189,999',
      originalPrice: 'KSH 199,999',
      image: '📱',
      rating: 4.8,
      reviews: 124,
      badge: 'Best Seller',
      category: 'Electronics'
    },
    {
      id: 2,
      name: 'Samsung 55" QLED TV',
      price: 'KSH 89,999',
      originalPrice: 'KSH 95,999',
      image: '📺',
      rating: 4.6,
      reviews: 89,
      badge: 'Hot Deal',
      category: 'Electronics'
    },
    {
      id: 3,
      name: 'LG Front Load Washer',
      price: 'KSH 65,999',
      originalPrice: null,
      image: '🧺',
      rating: 4.7,
      reviews: 56,
      badge: 'New',
      category: 'Appliances'
    },
    {
      id: 4,
      name: 'Premium Cotton Duvet',
      price: 'KSH 12,999',
      originalPrice: 'KSH 15,999',
      image: '🛏️',
      rating: 4.9,
      reviews: 203,
      badge: 'Popular',
      category: 'Beddings'
    },
    {
      id: 5,
      name: 'MacBook Air M3',
      price: 'KSH 159,999',
      originalPrice: null,
      image: '💻',
      rating: 4.8,
      reviews: 78,
      badge: 'Latest',
      category: 'Electronics'
    },
    {
      id: 6,
      name: 'Kitchen Blender Pro',
      price: 'KSH 8,999',
      originalPrice: 'KSH 10,999',
      image: '🥤',
      rating: 4.5,
      reviews: 145,
      badge: 'Sale',
      category: 'Appliances'
    }
  ];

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
          {products.map((product) => (
            <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden">
              <CardContent className="p-0">
                <div className="relative bg-gray-50 p-8 text-center">
                  <div className="text-6xl mb-4">{product.image}</div>
                  <Badge className="absolute top-4 left-4 bg-blue-600">
                    {product.badge}
                  </Badge>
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
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-gray-900">{product.price}</span>
                      {product.originalPrice && (
                        <span className="text-sm text-gray-500 line-through">{product.originalPrice}</span>
                      )}
                    </div>
                  </div>
                  
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Add to Cart
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Button size="lg" variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white">
            View All Products
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
