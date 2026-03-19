import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, subDays, startOfDay } from 'date-fns';
import { TrendingUp } from 'lucide-react';

export const RevenueChart = () => {
  const { data: orders } = useQuery({
    queryKey: ['revenue-chart-orders'],
    queryFn: async () => {
      const since = subDays(new Date(), 13).toISOString();
      const { data } = await supabase
        .from('orders')
        .select('total_amount, created_at')
        .gte('created_at', since)
        .order('created_at');
      return data || [];
    },
    staleTime: 60_000,
  });

  const chartData = useMemo(() => {
    const days: Record<string, number> = {};
    for (let i = 13; i >= 0; i--) {
      const key = format(subDays(new Date(), i), 'MMM dd');
      days[key] = 0;
    }
    orders?.forEach((o) => {
      const key = format(new Date(o.created_at), 'MMM dd');
      if (key in days) days[key] += Number(o.total_amount || 0);
    });
    return Object.entries(days).map(([date, revenue]) => ({ date, revenue }));
  }, [orders]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          Revenue Trend (14 days)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
              <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))' }}
                formatter={(value: number) => [`KSh ${value.toLocaleString()}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#revGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
