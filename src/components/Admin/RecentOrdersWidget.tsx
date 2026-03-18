import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

const statusColors: Record<string, string> = {
  pending: 'bg-warning/15 text-warning border-warning/30',
  confirmed: 'bg-info/15 text-info border-info/30',
  processing: 'bg-primary/15 text-primary border-primary/30',
  shipped: 'bg-secondary/15 text-secondary-foreground border-secondary/30',
  delivered: 'bg-success/15 text-success border-success/30',
  cancelled: 'bg-destructive/15 text-destructive border-destructive/30',
};

const RecentOrdersWidget = ({ onViewAll }: { onViewAll?: () => void }) => {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['recent-orders-widget'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('id, order_number, status, total_amount, created_at, shipping_info, payment_method')
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
    refetchInterval: 30_000,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className="h-4 w-4 text-muted-foreground" /> Recent Orders
        </CardTitle>
        {onViewAll && (
          <Button variant="ghost" size="sm" onClick={onViewAll} className="text-xs">
            View All <ArrowRight className="h-3 w-3 ml-1" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {orders && orders.length > 0 ? orders.map((order) => (
          <div key={order.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-xl hover:bg-muted/50 transition-colors">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-sm font-bold truncate">{order.order_number}</p>
              <p className="text-xs text-muted-foreground">
                {format(new Date(order.created_at), 'MMM dd, HH:mm')} · {(order.shipping_info as any)?.name || 'Guest'}
              </p>
            </div>
            <div className="text-right flex items-center gap-2">
              <p className="font-bold text-sm">KSh {order.total_amount.toLocaleString()}</p>
              <Badge variant="outline" className={`text-[10px] ${statusColors[order.status] || ''}`}>
                {order.status}
              </Badge>
            </div>
          </div>
        )) : (
          <p className="text-sm text-muted-foreground text-center py-4">No orders yet</p>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentOrdersWidget;
