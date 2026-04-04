import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Users, ShoppingBag, DollarSign, Crown, Award, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface CustomerInsight {
  total_customers: number;
  new_customers_this_month: number;
  total_revenue: number;
  average_order_value: number;
  customer_segments: {
    new: number;
    regular: number;
    loyal: number;
    vip: number;
  };
  top_customers: Array<{
    id: string;
    company_name: string;
    contact_person: string;
    total_spent: number;
    total_orders: number;
    customer_status: string;
  }>;
}

const CustomerInsights: React.FC = () => {
  const [insights, setInsights] = useState<CustomerInsight | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      setLoading(true);

      const [{ data: profiles, error: profilesError }, { data: orders, error: ordersError }] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, created_at, first_name, last_name, phone, city, county'),
        supabase
          .from('orders')
          .select('id, user_id, total_amount, created_at'),
      ]);

      if (profilesError || ordersError) {
        const error = profilesError || ordersError;
        console.error('SUPABASE ERROR:', error);
        throw error;
      }

      const ordersByUser = (orders || []).reduce<Record<string, { total_spent: number; total_orders: number }>>((acc, order) => {
        if (!order.user_id) return acc;

        const current = acc[order.user_id] || { total_spent: 0, total_orders: 0 };
        acc[order.user_id] = {
          total_spent: current.total_spent + Number(order.total_amount || 0),
          total_orders: current.total_orders + 1,
        };

        return acc;
      }, {});

      const customers = (profiles || []).map((profile) => {
        const metrics = ordersByUser[profile.id] || { total_spent: 0, total_orders: 0 };
        const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(' ').trim() || 'Customer';
        const contactPerson = profile.phone || [profile.city, profile.county].filter(Boolean).join(', ') || 'No contact details';

        let customerStatus = 'New';
        if (metrics.total_spent >= 50000 || metrics.total_orders >= 10) {
          customerStatus = 'VIP';
        } else if (metrics.total_spent >= 15000 || metrics.total_orders >= 5) {
          customerStatus = 'Loyal';
        } else if (metrics.total_orders > 0) {
          customerStatus = 'Regular';
        }

        return {
          id: profile.id,
          company_name: fullName,
          contact_person: contactPerson,
          total_spent: metrics.total_spent,
          total_orders: metrics.total_orders,
          customer_status: customerStatus,
          created_at: profile.created_at,
        };
      });

      const totalCustomers = customers.length;
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const newCustomersThisMonth = customers.filter(customer => {
        const createdDate = new Date(customer.created_at);
        return createdDate.getMonth() === currentMonth && 
               createdDate.getFullYear() === currentYear;
      }).length;

      const totalRevenue = customers.reduce((sum, customer) => 
        sum + (customer.total_spent || 0), 0);

      const totalOrders = customers.reduce((sum, customer) => 
        sum + (customer.total_orders || 0), 0);

      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      const segments = customers.reduce((acc, customer) => {
        const status = customer.customer_status?.toLowerCase() || 'new';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, { new: 0, regular: 0, loyal: 0, vip: 0 });

      const topCustomers = customers
        .sort((a, b) => (b.total_spent || 0) - (a.total_spent || 0))
        .slice(0, 5);

      setInsights({
        total_customers: totalCustomers,
        new_customers_this_month: newCustomersThisMonth,
        total_revenue: totalRevenue,
        average_order_value: averageOrderValue,
        customer_segments: segments,
        top_customers: topCustomers
      });

    } catch (error) {
      console.error('Error fetching customer insights:', error);
      toast({
        title: "Error",
        description: "Failed to load customer insights",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'New': 'bg-blue-100 text-blue-800',
      'Regular': 'bg-green-100 text-green-800',
      'Loyal': 'bg-purple-100 text-purple-800',
      'VIP': 'bg-yellow-100 text-yellow-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      'New': <Users className="h-4 w-4" />,
      'Regular': <Star className="h-4 w-4" />,
      'Loyal': <Award className="h-4 w-4" />,
      'VIP': <Crown className="h-4 w-4" />,
    };
    return icons[status] || <Users className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!insights) return null;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Customers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.total_customers}</div>
            <p className="text-xs text-muted-foreground">
              +{insights.new_customers_this_month} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {insights.total_revenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              From all customers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              Avg Order Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {Math.round(insights.average_order_value).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Per order
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Growth Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {insights.total_customers > 0 
                ? Math.round((insights.new_customers_this_month / insights.total_customers) * 100)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Monthly growth
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Customer Segments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Customer Segments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100 text-blue-800">
                  <Users className="h-3 w-3 mr-1" />
                  New
                </Badge>
              </div>
              <span className="font-medium">{insights.customer_segments.new}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Badge className="bg-green-100 text-green-800">
                  <Star className="h-3 w-3 mr-1" />
                  Regular
                </Badge>
              </div>
              <span className="font-medium">{insights.customer_segments.regular}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Badge className="bg-purple-100 text-purple-800">
                  <Award className="h-3 w-3 mr-1" />
                  Loyal
                </Badge>
              </div>
              <span className="font-medium">{insights.customer_segments.loyal}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Badge className="bg-yellow-100 text-yellow-800">
                  <Crown className="h-3 w-3 mr-1" />
                  VIP
                </Badge>
              </div>
              <span className="font-medium">{insights.customer_segments.vip}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Customers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {insights.top_customers.map((customer, index) => (
              <div key={customer.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{customer.company_name}</p>
                    <p className="text-sm text-muted-foreground">{customer.contact_person}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">KES {customer.total_spent?.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">{customer.total_orders} orders</div>
                </div>
              </div>
            ))}
            {insights.top_customers.length === 0 && (
              <div className="text-center py-4 text-muted-foreground">
                No customer data available yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CustomerInsights;