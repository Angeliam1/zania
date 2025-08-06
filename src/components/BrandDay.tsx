import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Star } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import PricingDisplay from './Products/PricingDisplay';
import StockIndicator from './StockIndicator';

const BrandDay = () => {
  const { addItem } = useCart();

  // Mock brand day products (featuring Samsung)
  const brandDayProducts = [
    {
      id: 'brand-1',
      name: 'Samsung Galaxy A54 5G 128GB',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
      price: 42000,
      originalPrice: 55000,
      brand: 'Samsung',
      rating: 4.4,
      reviews: 312,
      stock: 25,
      sold: 78,
      kit: false
    },
    {
      id: 'brand-2',
      name: 'Samsung 65" QLED 4K Smart TV',
      image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
      price: 120000,
      originalPrice: 165000,
      brand: 'Samsung',
      rating: 4.7,
      reviews: 156,
      stock: 8,
      sold: 23,
      kit: false
    },
    {
      id: 'brand-3',
      name: 'Samsung Home Theater Bundle',
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
      price: 85000,
      originalPrice: 120000,
      brand: 'Samsung',
      rating: 4.6,
      reviews: 89,
      stock: 12,
      sold: 34,
      kit: true,
      kitItems: ['Soundbar', 'Subwoofer', 'Remote', 'Cables']
    }
  ];

  const handleAddToCart = (product: any) => {
    addItem(product);
    toast({
      title: "Brand Day Deal Added!",
      description: `${product.name} added to cart at special price!`,
    });
  };

  return (
    <section className="py-12 bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="brandDay" className="mb-4 px-6 py-2 text-lg">
            🏷️ SAMSUNG BRAND DAY
          </Badge>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Samsung Brand Day | Top Deals
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Exclusive Samsung products with amazing discounts. Limited time offers!
          </p>
          <Button variant="outline" className="mt-4 border-green-600 text-green-600 hover:bg-green-600 hover:text-white">
            See All Samsung Products
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brandDayProducts.map((product) => (
            <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 border-green-200 overflow-hidden">
              <CardContent className="p-0">
                {/* Brand Day Banner */}
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-3 text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <span className="text-2xl">📱</span>
                    <span className="font-semibold">SAMSUNG BRAND DAY</span>
                  </div>
                </div>

                <div className="p-6">
                  {/* Product Image */}
                  <div className="relative mb-4 overflow-hidden rounded-lg">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {product.kit && (
                      <Badge className="absolute top-2 right-2 bg-green-600 text-white">
                        KIT BUNDLE
                      </Badge>
                    )}
                    <Badge variant="brandDay" className="absolute top-2 left-2">
                      -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                    </Badge>
                  </div>

                  {/* Product Info */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                        {product.brand} Official
                      </Badge>
                      <div className="flex items-center text-sm">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="ml-1">{product.rating} ({product.reviews})</span>
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-lg group-hover:text-green-600 transition-colors">
                      {product.name}
                    </h3>

                    {product.kit && product.kitItems && (
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Kit includes:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {product.kitItems.map((item, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {item}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <PricingDisplay
                      price={product.price}
                      originalPrice={product.originalPrice}
                      size="md"
                    />

                    <StockIndicator
                      stock={product.stock}
                      sold={product.sold}
                    />

                    <Button
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold"
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add Brand Day Deal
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

export default BrandDay;