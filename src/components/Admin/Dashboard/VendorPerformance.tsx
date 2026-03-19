import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Store, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const VendorPerformance = () => {
  const { data: vendors } = useQuery({
    queryKey: ['vendor-performance'],
    queryFn: async () => {
      const { data } = await supabase
        .from('vendors')
        .select('id, store_name, status, is_verified, commission_rate, total_sales, total_products')
        .order('total_sales', { ascending: false })
        .limit(5);
      return data || [];
    },
    staleTime: 60_000,
  });

  const totalVendors = vendors?.length || 0;
  const activeVendors = vendors?.filter(v => v.status === 'active').length || 0;

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2">
          <Store className="w-4 h-4 text-violet-600" />
          Vendor Performance
        </CardTitle>
        <Link to="/admin/vendors">
          <Button variant="ghost" size="sm" className="text-xs">
            View All <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 mb-4">
          <div className="text-center">
            <p className="text-2xl font-bold">{totalVendors}</p>
            <p className="text-[10px] text-muted-foreground">Total</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-emerald-600">{activeVendors}</p>
            <p className="text-[10px] text-muted-foreground">Active</p>
          </div>
        </div>

        <div className="space-y-3">
          {vendors?.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No vendors yet</p>
          )}
          {vendors?.map((vendor) => (
            <div key={vendor.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Store className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{vendor.store_name}</p>
                  <div className="flex items-center gap-1">
                    <Badge variant={vendor.status === 'active' ? 'default' : 'secondary'} className="text-[10px] h-4">
                      {vendor.status}
                    </Badge>
                    {vendor.is_verified && <Badge variant="outline" className="text-[10px] h-4">✓</Badge>}
                  </div>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold">KSh {(vendor.total_sales ?? 0).toLocaleString()}</p>
                <p className="text-[10px] text-muted-foreground">{vendor.total_products ?? 0} products</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
