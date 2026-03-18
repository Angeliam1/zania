import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import { Skeleton } from '@/components/ui/skeleton';

const ProductSectionsRow = () => {
  const { products, loading } = useDatabaseProducts();

  if (loading) {
    return (
      <section className="px-3 md:px-4 lg:px-6 py-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
        </div>
      </section>
    );
  }

  const allProducts = products.map(convertDatabaseProductToProduct);

  const trending = [...allProducts].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  const bestSellers = [...allProducts].sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
  const recommended = [...allProducts].filter(p => p.originalPrice && p.originalPrice > p.price);
  const newArrivals = [...allProducts].slice().reverse();

  const sections = [
    { title: 'Trending Now', products: trending },
    { title: 'Best Sellers', products: bestSellers },
    { title: 'Recommended For You', products: recommended.length > 0 ? recommended : allProducts },
    { title: 'New Arrivals', products: newArrivals },
  ];

  const ProductMiniCard = ({ product }: { product: any }) => {
    const discount = product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

    return (
      <Link to={`/product/${product.id}`} className="group">
        <div className="bg-card rounded-xl border border-border/30 overflow-hidden hover:shadow-md transition-all h-full">
          <div className="relative aspect-square bg-muted/20 p-2">
            {discount > 0 && (
              <span className="absolute top-2 left-2 bg-accent text-accent-foreground text-[10px] font-bold px-1.5 py-0.5 rounded z-10">
                {discount}% OFF
              </span>
            )}
            {product.image && product.image !== '/placeholder.svg' ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>
            )}
          </div>
          <div className="p-2.5">
            <h3 className="text-[11px] font-medium text-foreground line-clamp-2 mb-1 leading-snug min-h-[28px]">
              {product.name}
            </h3>
            <div className="flex items-center gap-0.5 mb-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-2.5 h-2.5 ${i < Math.floor(product.rating || 0) ? 'fill-accent text-accent' : 'text-muted-foreground/20'}`} />
              ))}
            </div>
            <p className="font-bold text-accent text-sm">
              KSh {product.price.toLocaleString()}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="text-[10px] text-muted-foreground line-through">
                KSh {product.originalPrice.toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </Link>
    );
  };

  return (
    <section className="px-3 md:px-4 lg:px-6 py-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {sections.map((section) => {
          const product = section.products[0];
          if (!product) return null;
          return (
            <div key={section.title}>
              <h3 className="text-xs md:text-sm font-bold text-foreground mb-2">{section.title}</h3>
              <ProductMiniCard product={product} />
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ProductSectionsRow;
