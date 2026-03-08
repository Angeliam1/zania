import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import { toast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

interface Props {
  productId: string;
  category: string;
  currentPrice: number;
}

const FrequentlyBoughtTogether: React.FC<Props> = ({ productId, category, currentPrice }) => {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const { products: dbProducts } = useDatabaseProducts();

  const relatedProducts = React.useMemo(() => {
    return dbProducts
      .filter(p => p.id !== productId && p.category?.toLowerCase() === category.toLowerCase() && p.in_stock)
      .slice(0, 2)
      .map(convertDatabaseProductToProduct);
  }, [dbProducts, productId, category]);

  if (relatedProducts.length === 0) return null;

  const bundleTotal = currentPrice + relatedProducts.reduce((sum, p) => sum + p.price, 0);
  const bundleDiscount = Math.round(bundleTotal * 0.05);
  const bundlePrice = bundleTotal - bundleDiscount;

  const handleAddBundle = () => {
    relatedProducts.forEach(p => addItem(p));
    toast({ title: 'Bundle added!', description: `${relatedProducts.length} items added to cart.` });
  };

  return (
    <div className="bg-card rounded-2xl border border-border/30 p-6">
      <h3 className="text-lg font-black mb-5">Frequently Bought Together</h3>
      <div className="flex items-center gap-3 flex-wrap mb-5">
        <div className="w-20 h-20 bg-muted/30 rounded-xl border-2 border-primary/20 flex items-center justify-center text-xs font-bold text-primary">
          This item
        </div>
        {relatedProducts.map((product, i) => (
          <React.Fragment key={product.id}>
            <Plus className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <button
              onClick={() => navigate(`/product/${product.id}`)}
              className="w-20 h-20 rounded-xl overflow-hidden border border-border/30 hover:border-primary/50 transition-all flex-shrink-0"
            >
              <img src={product.image || '/placeholder.svg'} alt={product.name} className="w-full h-full object-cover" />
            </button>
          </React.Fragment>
        ))}
      </div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black">KSh {bundlePrice.toLocaleString()}</span>
            <span className="text-sm text-muted-foreground line-through">KSh {bundleTotal.toLocaleString()}</span>
          </div>
          <Badge variant="secondary" className="mt-1 bg-emerald-500/10 text-emerald-600 border-0 text-xs font-bold">
            Save KSh {bundleDiscount.toLocaleString()} with bundle
          </Badge>
        </div>
        <Button onClick={handleAddBundle} className="rounded-xl font-bold">
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add All to Cart
        </Button>
      </div>
    </div>
  );
};

export default FrequentlyBoughtTogether;
