import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

const RevenueTrendWidget = () => {
  const { data: chartData, isLoading } = useQuery({
    queryKey: ['revenue-trend-7d'],
    queryFn: async () => {
      const from = startOfDay(subDays(new Date(), 7)).toISOString();
      const { data, error } = await supabase
        .from('orders')
        .select('total_amount, created_at')
        .gte('created_at', from)
        .order('created_at', { ascending: true });
      if (error) throw error;

      // Group by day
      const grouped: Record<string, number> = {};
      for (let i = 0; i <= 7; i++) {
        const day = format(subDays(new Date(), 7 - i), 'MMM dd');
        grouped[day] = 0;
      }
      data?.forEach(order => {
        const day = format(new Date(order.created_at), 'MMM dd');
        if (grouped[day] !== undefined) grouped[day] += order.total_amount;
      });

      return Object.entries(grouped).map(([date, revenue]) => ({ date, revenue }));
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Revenue Trend</CardTitle></CardHeader>
        <CardContent><Skeleton className="h-40" /></CardContent>
      </Card>
    );
  }

  const total = chartData?.reduce((sum, d) => sum + d.revenue, 0) || 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="h-4 w-4 text-primary" /> 7-Day Revenue
        </CardTitle>
        <p className="text-2xl font-black text-foreground">KSh {total.toLocaleString()}</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={140}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
            <YAxis hide />
            <Tooltip
              formatter={(value: number) => [`KSh ${value.toLocaleString()}`, 'Revenue']}
              contentStyle={{ borderRadius: '12px', fontSize: '12px' }}
            />
            <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#revGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default RevenueTrendWidget;
