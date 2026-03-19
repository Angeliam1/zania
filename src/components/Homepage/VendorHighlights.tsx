import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Check, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';

const VendorHighlights = () => {
  const { data: vendors = [] } = useQuery({
    queryKey: ['featured-vendors'],
    queryFn: async () => {
      const { data } = await supabase
        .from('vendors')
        .select('id, store_name, is_verified, logo_url, total_sales')
        .eq('status', 'active')
        .order('total_sales', { ascending: false })
        .limit(6);
      return data || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="mt-4 bg-card border border-border/40 rounded-sm overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/30">
        <h2 className="text-sm font-bold text-foreground flex items-center gap-1.5">
          <Store className="w-4 h-4 text-primary" /> Popular Vendors
        </h2>
        <Link to="/sell" className="text-accent text-[11px] font-semibold flex items-center gap-0.5 hover:underline">
          Open Your Store <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="p-3">
        {vendors.length > 0 ? (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
            {vendors.map(v => (
              <div key={v.id} className="text-center p-2 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-1.5">
                  {v.logo_url ? (
                    <img src={v.logo_url} alt={v.store_name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <Store className="w-5 h-5 text-primary" />
                  )}
                </div>
                <p className="text-[10px] font-bold text-foreground line-clamp-1">{v.store_name}</p>
                {v.is_verified && (
                  <Badge variant="secondary" className="text-[8px] h-4 mt-0.5 gap-0.5">
                    <Check className="w-2 h-2" /> Verified
                  </Badge>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4">
            <Store className="w-8 h-8 mx-auto mb-2 text-muted-foreground/30" />
            <p className="text-xs text-muted-foreground mb-2">Become our first vendor!</p>
            <Link to="/sell" className="text-accent text-xs font-bold hover:underline">
              Start Selling on ZANIA →
            </Link>
          </div>
        )}

        {/* CTA for sellers */}
        <Link to="/sell" className="block mt-3 bg-primary/5 border border-primary/20 rounded-lg p-3 text-center hover:bg-primary/10 transition-colors">
          <p className="text-xs font-bold text-foreground">🏪 Want to sell on ZANIA?</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Low 10% commission · Fast payouts via M-Pesa · Reach thousands of buyers</p>
        </Link>
      </div>
    </div>
  );
};

export default VendorHighlights;
