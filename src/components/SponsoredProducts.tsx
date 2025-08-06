import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, ExternalLink } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import PricingDisplay from './Products/PricingDisplay';
import StockIndicator from './StockIndicator';

const SponsoredProducts = () => {
  const { addItem } = useCart();

  // Mock sponsored products data
  const sponsoredProducts = [
    {
      id: 'sponsored-1',
      name: 'Samsung 43" Smart TV - 4K UHD LED',
      image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
      price: 45000,
      originalPrice: 65000,
      brand: 'Samsung',
      rating: 4.5,
      reviews: 234,
      stock: 15,
      sold: 45,
      sponsor: 'Samsung Official Store'
    },
    {
      id: 'sponsored-2', 
      name: 'HP Pavilion Gaming Laptop - Intel i5, 8GB RAM',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
      price: 75000,
      originalPrice: 95000,
      brand: 'HP',
      rating: 4.3,
      reviews: 156,
      stock: 8,
      sold: 22,
      sponsor: 'HP Kenya'
    },
    {
      id: 'sponsored-3',
      name: 'LG Double Door Refrigerator - 420L',
      image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400',
      price: 85000,
      originalPrice: 105000,
      brand: 'LG',
      rating: 4.6,
      reviews: 89,
      stock: 12,
      sold: 18,
      sponsor: 'LG Electronics'
    }
  ];

  const handleAddToCart = (product: any) => {
    addItem(product);
    toast({
      title: "Sponsored Product Added",
      description: `${product.name} has been added to your cart.`,
    });
  };

  return (
    <section className="py-12 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Badge variant="sponsored" className="mb-2 px-4 py-1">
              💼 SPONSORED PRODUCTS
            </Badge>
            <h2 className="text-3xl font-bold text-gray-900">
              Featured by Our Partners
            </h2>
            <p className="text-gray-600 mt-2">Handpicked deals from trusted brands</p>
          </div>
          <Button variant="outline" className="hidden md:flex">
            View All Sponsored
            <ExternalLink className="w-4 h-4 ml-2" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sponsoredProducts.map((product) => (
            <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50">
              <CardContent className="p-0">
                {/* Sponsored Banner */}
                <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-black p-2 text-center">
                  <Badge variant="sponsored" className="bg-black text-yellow-400">
                    SPONSORED BY {product.sponsor}
                  </Badge>
                </div>

                <div className="p-6">
                  {/* Product Image */}
                  <div className="relative mb-4 overflow-hidden rounded-lg">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-xs">
                        {product.brand}
                      </Badge>
                      <div className="flex items-center text-sm text-yellow-600">
                        ⭐ {product.rating} ({product.reviews})
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-lg group-hover:text-blue-600 transition-colors">
                      {product.name}
                    </h3>

                    <PricingDisplay
                      price={product.price}
                      originalPrice={product.originalPrice}
                      size="md"
                    />

                    <StockIndicator
                      stock={product.stock}
                      sold={product.sold}
                    />

                    <div className="flex gap-2">
                      <Button
                        className="flex-1 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-black font-semibold"
                        onClick={() => handleAddToCart(product)}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Add to Cart
                      </Button>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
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

export default SponsoredProducts;