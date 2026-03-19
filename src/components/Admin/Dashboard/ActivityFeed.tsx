import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, ShoppingCart, Store, Package, UserPlus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';

interface FeedItem {
  id: string;
  type: 'order' | 'vendor' | 'product' | 'customer';
  message: string;
  time: string;
}

const ICON_MAP = {
  order: ShoppingCart,
  vendor: Store,
  product: Package,
  customer: UserPlus,
};

const COLOR_MAP = {
  order: 'text-blue-600 bg-blue-500/10',
  vendor: 'text-violet-600 bg-violet-500/10',
  product: 'text-cyan-600 bg-cyan-500/10',
  customer: 'text-emerald-600 bg-emerald-500/10',
};

export const ActivityFeed = () => {
  const { data: feedItems } = useQuery({
    queryKey: ['activity-feed'],
    queryFn: async () => {
      const items: FeedItem[] = [];

      // Recent orders
      const { data: orders } = await supabase
        .from('orders')
        .select('id, order_number, status, created_at')
        .order('created_at', { ascending: false })
        .limit(4);

      orders?.forEach(o => {
        items.push({
          id: `order-${o.id}`,
          type: 'order',
          message: `Order #${o.order_number} — ${o.status}`,
          time: o.created_at,
        });
      });

      // Recent vendors
      const { data: vendors } = await supabase
        .from('vendors')
        .select('id, store_name, status, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      vendors?.forEach(v => {
        items.push({
          id: `vendor-${v.id}`,
          type: 'vendor',
          message: `${v.store_name} — ${v.status}`,
          time: v.created_at,
        });
      });

      // Sort by time desc
      return items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 8);
    },
    staleTime: 30_000,
    refetchInterval: 30_000,
  });

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {(!feedItems || feedItems.length === 0) && (
            <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
          )}
          {feedItems?.map((item) => {
            const Icon = ICON_MAP[item.type];
            const colors = COLOR_MAP[item.type];
            return (
              <div key={item.id} className="flex items-start gap-3">
                <div className={`p-1.5 rounded-lg flex-shrink-0 ${colors}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm truncate">{item.message}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {formatDistanceToNow(new Date(item.time), { addSuffix: true })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
