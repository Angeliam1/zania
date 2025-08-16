import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';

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
  const { categories, loading } = useCategories();
  
  // Filter categories that have uploaded images and limit results
  const categoriesWithImages = categories.filter(category => category.image_url);
  const displayedCategories = categoriesWithImages.slice(0, limit);

  const gradients = [
    'from-blue-500 to-blue-600',
    'from-purple-500 to-purple-600', 
    'from-green-500 to-green-600',
    'from-red-500 to-red-600',
    'from-pink-500 to-pink-600',
    'from-orange-500 to-orange-600'
  ];

  if (loading) {
    return (
      <section className={`py-12 ${className}`}>
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="text-muted-foreground">Loading categories...</div>
          </div>
        </div>
      </section>
    );
  }

  if (displayedCategories.length === 0) {
    return (
      <section className={`py-12 ${className}`}>
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="text-muted-foreground">No categories with images available yet.</div>
          </div>
        </div>
      </section>
    );
  }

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
          {displayedCategories.map((category, index) => (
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
                      src={category.image_url}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => {
                        e.currentTarget.src = '/placeholder.svg';
                      }}
                    />
                    {/* Gradient Overlay */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${gradients[index % gradients.length]} opacity-80 group-hover:opacity-70 transition-opacity duration-300`} />
                    
                    {/* Content Overlay */}
                    <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                      <div className="transform group-hover:translate-y-0 translate-y-2 transition-transform duration-300">
                        <h3 className="text-xl font-bold mb-2">{category.name}</h3>
                        <p className="text-white/90 text-sm mb-3 line-clamp-2">
                          {category.description || 'Explore our collection'}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-white/80 text-sm">
                            Browse products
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