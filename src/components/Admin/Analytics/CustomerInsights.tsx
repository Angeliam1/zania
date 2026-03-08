import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, UserPlus, Repeat, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface CustomerInsightsProps {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  ordersByStatus: Array<{ status: string; count: number }>;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'hsl(43, 96%, 56%)',
  processing: 'hsl(217, 91%, 60%)',
  shipped: 'hsl(271, 91%, 65%)',
  delivered: 'hsl(142, 71%, 45%)',
  completed: 'hsl(142, 71%, 45%)',
  cancelled: 'hsl(0, 84%, 60%)',
  refunded: 'hsl(339, 90%, 51%)',
};

const CustomerInsights = ({ totalCustomers, newCustomers, returningCustomers, ordersByStatus }: CustomerInsightsProps) => {
  const conversionRate = totalCustomers > 0 ? ((returningCustomers / totalCustomers) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Customer Stats */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Customer Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-xl bg-muted/50">
              <Users className="h-5 w-5 mx-auto mb-1 text-primary" />
              <div className="text-2xl font-bold">{totalCustomers}</div>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-muted/50">
              <UserPlus className="h-5 w-5 mx-auto mb-1 text-blue-500" />
              <div className="text-2xl font-bold">{newCustomers}</div>
              <p className="text-xs text-muted-foreground">New (30d)</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-muted/50">
              <Repeat className="h-5 w-5 mx-auto mb-1 text-green-500" />
              <div className="text-2xl font-bold">{returningCustomers}</div>
              <p className="text-xs text-muted-foreground">Returning</p>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-primary/5 border border-primary/10">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Repeat Purchase Rate</span>
            </div>
            <Badge variant="secondary" className="font-bold">
              {conversionRate.toFixed(1)}%
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Order Status Breakdown */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Order Status Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          {ordersByStatus.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              No order data available
            </div>
          ) : (
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ordersByStatus}>
                  <XAxis
                    dataKey="status"
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(v) => v.charAt(0).toUpperCase() + v.slice(1)}
                  />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip
                    formatter={(value: number) => [value, 'Orders']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid hsl(var(--border))',
                      background: 'hsl(var(--card))',
                      color: 'hsl(var(--foreground))',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {ordersByStatus.map((entry, index) => (
                      <Cell key={index} fill={STATUS_COLORS[entry.status] || 'hsl(var(--primary))'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerInsights;
