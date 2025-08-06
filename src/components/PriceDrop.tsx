import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, TrendingDown, Star } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import PricingDisplay from './Products/PricingDisplay';

const PriceDrop = () => {
  const { addItem } = useCart();

  // Mock price drop products
  const priceDropProducts = [
    {
      id: 'drop-1',
      name: 'MacBook Air M2 13" 256GB',
      image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400',
      price: 145000,
      originalPrice: 185000,
      previousPrice: 165000,
      brand: 'Apple',
      rating: 4.8,
      reviews: 234,
      dropAmount: 20000,
      dropPercentage: 12
    },
    {
      id: 'drop-2',
      name: 'Sony PlayStation 5 Console',
      image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400',
      price: 75000,
      originalPrice: 95000,
      previousPrice: 85000,
      brand: 'Sony',
      rating: 4.9,
      reviews: 512,
      dropAmount: 10000,
      dropPercentage: 11
    },
    {
      id: 'drop-3',
      name: 'iPhone 14 Pro 128GB',
      image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
      price: 135000,
      originalPrice: 165000,
      previousPrice: 155000,
      brand: 'Apple',
      rating: 4.7,
      reviews: 892,
      dropAmount: 20000,
      dropPercentage: 13
    },
    {
      id: 'drop-4',
      name: 'Dell XPS 13 Laptop',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
      price: 95000,
      originalPrice: 125000,
      previousPrice: 110000,
      brand: 'Dell',
      rating: 4.5,
      reviews: 156,
      dropAmount: 15000,
      dropPercentage: 14
    }
  ];

  const handleAddToCart = (product: any) => {
    addItem(product);
    toast({
      title: "Price Drop Deal Added!",
      description: `${product.name} added to cart at dropped price!`,
    });
  };

  return (
    <section className="py-12 bg-gradient-to-br from-purple-50 to-indigo-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="priceDrop" className="mb-4 px-6 py-2 text-lg">
            📉 PRICE DROP
          </Badge>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Price Drop | Top Picks For You
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Prices have dropped on these popular items. Get them before they go back up!
          </p>
          <Button variant="outline" className="mt-4 border-purple-600 text-purple-600 hover:bg-purple-600 hover:text-white">
            See All Price Drops
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {priceDropProducts.map((product) => (
            <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 border-purple-200 overflow-hidden">
              <CardContent className="p-0">
                {/* Price Drop Banner */}
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-3 text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <TrendingDown className="w-5 h-5" />
                    <span className="font-semibold text-sm">PRICE DROPPED</span>
                  </div>
                </div>

                <div className="p-4">
                  {/* Product Image */}
                  <div className="relative mb-4 overflow-hidden rounded-lg">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <Badge variant="priceDrop" className="absolute top-2 left-2">
                      -{product.dropPercentage}%
                    </Badge>
                  </div>

                  {/* Product Info */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-xs">
                        {product.brand}
                      </Badge>
                      <div className="flex items-center text-sm">
                        <Star className="w-3 h-3 text-yellow-400 fill-current" />
                        <span className="ml-1 text-xs">{product.rating}</span>
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-sm group-hover:text-purple-600 transition-colors line-clamp-2">
                      {product.name}
                    </h3>

                    {/* Price Drop Information */}
                    <div className="space-y-2">
                      <PricingDisplay
                        price={product.price}
                        originalPrice={product.originalPrice}
                        size="sm"
                        showSavings={false}
                      />
                      
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-600">Previous:</span>
                          <span className="line-through text-gray-500">
                            KSH {product.previousPrice.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-purple-600">You save:</span>
                          <span className="text-green-600">
                            KSH {product.dropAmount.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold"
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingCart className="w-3 h-3 mr-1" />
                      Grab Deal
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PriceDrop;