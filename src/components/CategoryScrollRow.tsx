import React from 'react';
import { Link } from 'react-router-dom';
import { useCategories } from '@/hooks/useCategories';
import { Smartphone, Tv, Headphones, Laptop, Home, BedDouble, Shirt, Watch, Camera, Gamepad2 } from 'lucide-react';

// Map category names to icons
const categoryIcons: Record<string, React.ElementType> = {
  'smartphones': Smartphone,
  'phones': Smartphone,
  'mobile': Smartphone,
  'tvs': Tv,
  'television': Tv,
  'audio': Headphones,
  'laptops': Laptop,
  'computers': Laptop,
  'home appliances': Home,
  'appliances': Home,
  'bedding': BedDouble,
  'fashion': Shirt,
  'watches': Watch,
  'cameras': Camera,
  'gaming': Gamepad2,
};

const getIconForCategory = (categoryName: string) => {
  const lowerName = categoryName.toLowerCase();
  for (const [key, icon] of Object.entries(categoryIcons)) {
    if (lowerName.includes(key)) {
      return icon;
    }
  }
  return Smartphone; // Default icon
};

// Vibrant colors for category circles
const categoryColors = [
  'from-blue-500 to-cyan-500',
  'from-purple-500 to-pink-500',
  'from-orange-500 to-red-500',
  'from-green-500 to-teal-500',
  'from-indigo-500 to-purple-500',
  'from-rose-500 to-orange-500',
  'from-cyan-500 to-blue-500',
  'from-amber-500 to-yellow-500',
];

const CategoryScrollRow = () => {
  const { categories, loading } = useCategories();

  if (loading) {
    return (
      <div className="py-4 px-4">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 min-w-[70px]">
              <div className="w-14 h-14 rounded-full bg-muted animate-pulse" />
              <div className="w-12 h-3 rounded bg-muted animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-4 px-4">
      <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
        {categories.map((category, index) => {
          const IconComponent = getIconForCategory(category.name);
          const colorClass = categoryColors[index % categoryColors.length];
          
          return (
            <Link
              key={category.id}
              to={`/products?category=${encodeURIComponent(category.name)}`}
              className="flex flex-col items-center gap-2 min-w-[70px] group"
            >
              <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                <IconComponent className="w-7 h-7 text-white" />
              </div>
              <span className="text-xs font-medium text-foreground text-center line-clamp-1 max-w-[70px]">
                {category.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryScrollRow;
