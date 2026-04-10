import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import MarketplaceHeader from '@/components/Marketplace/MarketplaceHeader';
import MarketplaceBottomNav from '@/components/Marketplace/MarketplaceBottomNav';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Store, CheckCircle, Star, Package } from 'lucide-react';

const VendorStorePage = () => {
  const { vendorId } = useParams<{ vendorId: string }>();
  const [vendor, setVendor] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!vendorId) return;
    const load = async () => {
      setLoading(true);
      const [vendorRes, productsRes] = await Promise.all([
        supabase.from('public_vendors' as any).select('*').eq('id', vendorId).single(),
        supabase.from('products').select('*, product_images(*)').eq('vendor_id', vendorId).eq('is_active', true).order('created_at', { ascending: false }),
      ]);
      if (vendorRes.data) setVendor(vendorRes.data);
      if (productsRes.data) setProducts(productsRes.data);
      setLoading(false);
    };
    load();
  }, [vendorId]);

  const getProductImage = (product: any) => {
    const primary = product.product_images?.find((img: any) => img.is_primary);
    return primary?.image_url || product.product_images?.[0]?.image_url || product.image_url || product.image || '/placeholder.svg';
  };

  if (loading) {
    return (
      <div className="min-h-screen pb-16 md:pb-0">
        <MarketplaceHeader />
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
          <Skeleton className="h-48 w-full rounded-xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-64 rounded-lg" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen pb-16 md:pb-0">
        <MarketplaceHeader />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <Store className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Store Not Found</h1>
          <p className="text-muted-foreground mb-6">This vendor store doesn't exist or has been removed.</p>
          <Link to="/products" className="text-primary hover:underline">Browse all products →</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <MarketplaceHeader />

      {/* Vendor Banner */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
          <div className="flex items-start gap-4 md:gap-6">
            {vendor.logo_url ? (
              <img src={vendor.logo_url} alt={vendor.store_name} className="w-16 h-16 md:w-24 md:h-24 rounded-xl object-cover border-2 border-background shadow-lg" />
            ) : (
              <div className="w-16 h-16 md:w-24 md:h-24 rounded-xl bg-primary/10 flex items-center justify-center border-2 border-background shadow-lg">
                <Store className="w-8 h-8 md:w-12 md:h-12 text-primary" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl md:text-3xl font-bold">{vendor.store_name}</h1>
                {vendor.is_verified && (
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 gap-1">
                    <CheckCircle className="w-3 h-3" /> Verified
                  </Badge>
                )}
              </div>
              {vendor.store_description && (
                <p className="text-muted-foreground text-sm mt-1 line-clamp-2">{vendor.store_description}</p>
              )}
              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Package className="w-4 h-4" /> {products.length} products</span>
                <span className="flex items-center gap-1"><Star className="w-4 h-4 text-amber-500" /> New Seller</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <h2 className="text-lg font-bold mb-4">All Products ({products.length})</h2>
        {products.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>This store doesn't have any products yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {products.map((product) => (
              <Link key={product.id} to={`/product/${product.id}`} className="group">
                <div className="bg-card rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-square bg-muted relative overflow-hidden">
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    {product.badge && (
                      <Badge className="absolute top-2 left-2 text-[10px]">{product.badge}</Badge>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-medium line-clamp-2 group-hover:text-primary transition-colors">{product.name}</h3>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-base font-bold text-primary">KES {product.price?.toLocaleString()}</span>
                      {product.original_price && product.original_price > product.price && (
                        <span className="text-xs text-muted-foreground line-through">KES {product.original_price.toLocaleString()}</span>
                      )}
                    </div>
                    {product.stock_quantity !== null && product.stock_quantity <= 5 && product.stock_quantity > 0 && (
                      <p className="text-[10px] text-amber-600 mt-1">Only {product.stock_quantity} left</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer />
      <WhatsAppButton />
      <MarketplaceBottomNav />
    </div>
  );
};

export default VendorStorePage;
