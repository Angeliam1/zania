import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Check, ArrowRight, Shield } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';

const VendorHighlights = () => {
  const { data: vendors = [] } = useQuery({
    queryKey: ['featured-vendors'],
    queryFn: async () => {
      const { data } = await supabase
        .from('public_vendors' as any)
        .select('id, store_name, is_verified, logo_url')
        .eq('status', 'active')
        .limit(6);
      return (data || []) as Array<{ id: string; store_name: string; is_verified: boolean; logo_url: string | null }>;
    },
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="mt-4 bg-card border border-border/40 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/30 bg-muted/20">
        <h2 className="text-sm font-black text-foreground flex items-center gap-1.5">
          <Store className="w-4 h-4 text-primary" /> Popular Vendors
        </h2>
        <Link to="/sell" className="text-accent text-[11px] font-bold flex items-center gap-0.5 hover:underline">
          Open Your Store <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="p-4">
        {vendors.length > 0 ? (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {vendors.map(v => (
              <div key={v.id} className="text-center p-3 bg-muted/20 rounded-xl hover:bg-muted/40 hover:shadow-sm transition-all group cursor-pointer border border-border/20">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform shadow-sm">
                  {v.logo_url ? (
                    <img src={v.logo_url} alt={v.store_name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <Store className="w-5 h-5 text-primary" />
                  )}
                </div>
                <p className="text-[10px] font-bold text-foreground line-clamp-1">{v.store_name}</p>
                {v.is_verified && (
                  <Badge variant="secondary" className="text-[8px] h-4 mt-1 gap-0.5">
                    <Check className="w-2 h-2" /> Verified
                  </Badge>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Store className="w-7 h-7 text-primary" />
            </div>
            <p className="text-xs font-bold text-foreground mb-1">Become our first vendor!</p>
            <p className="text-[10px] text-muted-foreground mb-3">Reach thousands of buyers across Kenya</p>
            <Link to="/sell" className="inline-flex bg-accent text-accent-foreground text-xs font-bold px-4 py-2 rounded-lg hover:shadow-md transition-all">
              Start Selling on ZANIA →
            </Link>
          </div>
        )}

        {/* CTA for sellers */}
        <Link to="/sell" className="block mt-4 bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 rounded-xl p-4 text-center hover:shadow-md transition-all group">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Shield className="w-4 h-4 text-primary" />
            <p className="text-xs font-black text-foreground">Want to sell on ZANIA?</p>
          </div>
          <p className="text-[10px] text-muted-foreground">Low 10% commission · Fast M-Pesa payouts · Thousands of buyers · Free store setup</p>
        </Link>
      </div>
    </div>
  );
};

export default VendorHighlights;
