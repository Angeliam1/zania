import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  productCount: number;
  color: string;
  featured: boolean;
}

const categories: Category[] = [
  {
    id: 'smartphones',
    name: 'Smartphones',
    description: 'Latest iPhone, Samsung, and Android devices',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&h=200&fit=crop',
    productCount: 150,
    color: 'from-blue-500 to-blue-600',
    featured: true
  },
  {
    id: 'laptops',
    name: 'Laptops & Computers',
    description: 'High-performance laptops and desktop computers',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=200&fit=crop',
    productCount: 80,
    color: 'from-purple-500 to-purple-600',
    featured: true
  },
  {
    id: 'appliances',
    name: 'Home Appliances',
    description: 'Kitchen and home appliances for modern living',
    image: 'https://images.unsplash.com/photo-1556909114-5ba7e5702267?w=300&h=200&fit=crop',
    productCount: 120,
    color: 'from-green-500 to-green-600',
    featured: true
  },
  {
    id: 'audio',
    name: 'Audio & Video',
    description: 'Speakers, headphones, and entertainment systems',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop',
    productCount: 90,
    color: 'from-red-500 to-red-600',
    featured: true
  },
  {
    id: 'bedding',
    name: 'Bedding & Comfort',
    description: 'Premium bedsheets, pillows, and mattresses',
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=300&h=200&fit=crop',
    productCount: 60,
    color: 'from-pink-500 to-pink-600',
    featured: true
  },
  {
    id: 'gaming',
    name: 'Gaming',
    description: 'Gaming consoles, accessories, and peripherals',
    image: 'https://images.unsplash.com/photo-1592840496694-26d035b52b5d?w=300&h=200&fit=crop',
    productCount: 70,
    color: 'from-orange-500 to-orange-600',
    featured: true
  }
];

interface FeaturedCategoriesProps {
  className?: string;
  showTitle?: boolean;
  title?: string;
  limit?: number;
  variant?: 'grid' | 'carousel';
}

const FeaturedCategories: React.FC<FeaturedCategoriesProps> = ({ 
  className = '', 
  showTitle = true,
  title = "Shop by Category",
  limit = 6,
  variant = 'grid'
}) => {
  const displayedCategories = categories.slice(0, limit);

  return (
    <section className={`py-12 ${className}`}>
      <div className="container mx-auto px-4">
        {showTitle && (
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">{title}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explore our wide range of categories and find exactly what you're looking for.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedCategories.map((category) => (
            <Link 
              key={category.id} 
              to={`/products?category=${encodeURIComponent(category.name)}`}
              className="block group"
            >
              <Card className="overflow-hidden group-hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-0">
                <div className="relative overflow-hidden">
                  {/* Background Image */}
                  <div className="aspect-[4/3] relative">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => {
                        e.currentTarget.src = '/placeholder.svg';
                      }}
                    />
                    {/* Gradient Overlay */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-80 group-hover:opacity-70 transition-opacity duration-300`} />
                    
                    {/* Content Overlay */}
                    <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                      <div className="transform group-hover:translate-y-0 translate-y-2 transition-transform duration-300">
                        <h3 className="text-xl font-bold mb-2">{category.name}</h3>
                        <p className="text-white/90 text-sm mb-3 line-clamp-2">
                          {category.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-white/80 text-sm">
                            {category.productCount}+ products
                          </span>
                          <div className="flex items-center gap-1 text-sm font-medium group-hover:translate-x-1 transition-transform duration-300">
                            Shop Now
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* View All Categories Button */}
        <div className="text-center mt-12">
          <Link to="/products">
            <Card className="inline-block group hover:shadow-lg transition-all duration-300 cursor-pointer border-dashed border-2 border-muted-foreground/20 hover:border-primary/40">
              <CardContent className="p-8">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted/50 rounded-full flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <ArrowRight className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
                    View All Categories
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Discover our complete range of products
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedCategories;