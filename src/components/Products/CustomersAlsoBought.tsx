import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import MarketplaceProductCard from '@/components/Marketplace/MarketplaceProductCard';

interface Props {
  productId: string;
  category: string;
}

const CustomersAlsoBought: React.FC<Props> = ({ productId, category }) => {
  const { products: dbProducts } = useDatabaseProducts();

  const related = React.useMemo(() => {
    return dbProducts
      .map(convertDatabaseProductToProduct)
      .filter(
        (p) =>
          p.id !== productId &&
          p.category?.toLowerCase() === category.toLowerCase() &&
          p.inStock
      )
      .sort((a, b) => (b.reviews || 0) - (a.reviews || 0))
      .slice(0, 6);
  }, [dbProducts, productId, category]);

  if (related.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <ShoppingBag className="w-4 h-4 text-accent" />
        <h2 className="text-sm font-bold text-foreground">Customers Also Bought</h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {related.map((product) => (
          <MarketplaceProductCard key={product.id} product={product} compact />
        ))}
      </div>
    </div>
  );
};

export default CustomersAlsoBought;
