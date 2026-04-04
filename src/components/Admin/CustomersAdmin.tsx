import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Search, Edit, Trash2, Users, Crown, Star, Award, Eye } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import CustomerDetailModal from './CustomerDetailModal';

const getDerivedTier = (totalSpent: number) => {
  if (totalSpent >= 100000) return 'platinum';
  if (totalSpent >= 50000) return 'gold';
  if (totalSpent >= 15000) return 'silver';
  return 'bronze';
};

const getDerivedStatus = (totalOrders: number, totalSpent: number) => {
  if (totalSpent >= 100000 || totalOrders >= 10) return 'VIP';
  if (totalSpent >= 50000 || totalOrders >= 5) return 'Loyal';
  if (totalOrders > 0) return 'Regular';
  return 'New';
};

const CustomersAdmin = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    company_name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    tax_id: '',
    credit_limit: 0,
    tier: 'bronze' as 'bronze' | 'silver' | 'gold' | 'platinum',
  });

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const [{ data: profiles, error: profilesError }, { data: orders, error: ordersError }] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, created_at, first_name, last_name, phone, address, city, county'),
        supabase
          .from('orders')
          .select('id, user_id, total_amount, created_at, shipping_info'),
      ]);

      if (profilesError || ordersError) {
        const error = profilesError || ordersError;
        console.error('SUPABASE ERROR:', error);
        toast({
          title: "Error",
          description: "Failed to load customers. Please try again.",
          variant: "destructive",
        });
        return;
      }

      const orderMetrics = (orders || []).reduce((acc, order) => {
        if (!order.user_id) return acc;

        const shippingInfo = (order.shipping_info as Record<string, unknown> | null) || null;
        const current = acc[order.user_id] || {
          total_orders: 0,
          total_spent: 0,
          last_order_date: null,
          email: '',
        };

        acc[order.user_id] = {
          total_orders: current.total_orders + 1,
          total_spent: current.total_spent + Number(order.total_amount || 0),
          last_order_date:
            !current.last_order_date || new Date(order.created_at) > new Date(current.last_order_date)
              ? order.created_at
              : current.last_order_date,
          email:
            typeof shippingInfo?.email === 'string' && shippingInfo.email.length > 0
              ? shippingInfo.email
              : current.email,
        };

        return acc;
      }, {} as Record<string, { total_orders: number; total_spent: number; last_order_date: string | null; email: string }>);

      const mappedCustomers = (profiles || [])
        .map((profile) => {
          const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(' ').trim() || 'Registered User';
          const metrics = orderMetrics[profile.id] || {
            total_orders: 0,
            total_spent: 0,
            last_order_date: null,
            email: '',
          };
          const tier = getDerivedTier(metrics.total_spent);

          return {
            id: profile.id,
            user_id: profile.id,
            company_name: fullName,
            contact_person: fullName,
            email: metrics.email,
            phone: profile.phone || '',
            address: [profile.address, profile.city, profile.county].filter(Boolean).join(', '),
            tax_id: '',
            credit_limit: 0,
            tier,
            customer_status: getDerivedStatus(metrics.total_orders, metrics.total_spent),
            total_orders: metrics.total_orders,
            total_spent: metrics.total_spent,
            created_at: profile.created_at,
            last_order_date: metrics.last_order_date,
          };
        })
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setCustomers(mappedCustomers);
    } catch (error) {
      console.error('SUPABASE ERROR:', error);
      toast({
        title: "Error", 
        description: "Failed to load customers. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const resetForm = useCallback(() => {
    setFormData({
      company_name: '',
      contact_person: '',
      email: '',
      phone: '',
      address: '',
      tax_id: '',
      credit_limit: 0,
      tier: 'bronze' as 'bronze' | 'silver' | 'gold' | 'platinum',
    });
  }, []);

  const handleInputChange = useCallback((field: string, value: string | number) => {
    if (field === 'search') {
      setSearchTerm(value as string);
    } else if (field === 'tier_filter') {
      setTierFilter(value as string);
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (editingCustomer) {
        const { error } = await supabase
          .from('customers')
          .update(formData)
          .eq('id', editingCustomer.id);

        if (error) throw error;

        toast({
          title: "Success!",
          description: "Customer updated successfully",
        });
        setIsEditDialogOpen(false);
      } else {
        const { error } = await supabase
          .from('customers')
          .insert([formData]);

        if (error) throw error;

        toast({
          title: "Success!",
          description: "Customer added successfully",
        });
        setIsAddDialogOpen(false);
      }

      resetForm();
      setEditingCustomer(null);
      fetchCustomers();
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [formData, editingCustomer, resetForm, fetchCustomers]);

  const handleEdit = useCallback((customer: any) => {
    setEditingCustomer(customer);
    setFormData({
      company_name: customer.company_name,
      contact_person: customer.contact_person,
      email: customer.email,
      phone: customer.phone || '',
      address: customer.address || '',
      tax_id: customer.tax_id || '',
      credit_limit: customer.credit_limit || 0,
      tier: customer.tier,
    });
    setIsEditDialogOpen(true);
  }, []);

  const handleDelete = useCallback(async (customerId: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;

    try {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', customerId);

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Customer deleted successfully",
      });
      fetchCustomers();
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete customer",
        variant: "destructive",
      });
    }
  }, [fetchCustomers]);

  const getTierColor = useCallback((tier: string) => {
    const colors = {
      bronze: 'bg-amber-100 text-amber-800',
      silver: 'bg-gray-100 text-gray-800',
      gold: 'bg-yellow-100 text-yellow-800',
      platinum: 'bg-purple-100 text-purple-800',
    };
    return colors[tier] || 'bg-gray-100 text-gray-800';
  }, []);

  const getTierIcon = useCallback((tier: string) => {
    const icons = {
      bronze: <Award className="h-4 w-4" />,
      silver: <Star className="h-4 w-4" />,
      gold: <Crown className="h-4 w-4" />,
      platinum: <Crown className="h-4 w-4" />,
    };
    return icons[tier] || <Award className="h-4 w-4" />;
  }, []);

  const getStatusColor = useCallback((status: string) => {
    const colors = {
      'New': 'bg-blue-100 text-blue-800',
      'Regular': 'bg-green-100 text-green-800', 
      'Loyal': 'bg-purple-100 text-purple-800',
      'VIP': 'bg-yellow-100 text-yellow-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  }, []);

  const getStatusIcon = useCallback((status: string) => {
    const icons = {
      'New': <Users className="h-4 w-4" />,
      'Regular': <Star className="h-4 w-4" />,
      'Loyal': <Award className="h-4 w-4" />,
      'VIP': <Crown className="h-4 w-4" />,
    };
    return icons[status] || <Users className="h-4 w-4" />;
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter(customer => {
      const matchesSearch = customer.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           customer.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           customer.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTier = tierFilter === 'all' || customer.tier === tierFilter;
      return matchesSearch && matchesTier;
    });
  }, [customers, searchTerm, tierFilter]);

  const CustomerForm = useMemo(() => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="company_name">Company Name *</Label>
          <Input
            id="company_name"
            value={formData.company_name}
            onChange={(e) => handleInputChange('company_name', e.target.value)}
            placeholder="ABC Ltd"
            required
          />
        </div>
        <div>
          <Label htmlFor="contact_person">Contact Person *</Label>
          <Input
            id="contact_person"
            value={formData.contact_person}
            onChange={(e) => handleInputChange('contact_person', e.target.value)}
            placeholder="John Doe"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            placeholder="john@abc.com"
            required
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            placeholder="+254 700 000 000"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="address">Address</Label>
        <Textarea
          id="address"
          value={formData.address}
          onChange={(e) => handleInputChange('address', e.target.value)}
          placeholder="Company address..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="tax_id">Tax ID</Label>
          <Input
            id="tax_id"
            value={formData.tax_id}
            onChange={(e) => handleInputChange('tax_id', e.target.value)}
            placeholder="P051234567M"
          />
        </div>
        <div>
          <Label htmlFor="tier">Customer Tier</Label>
          <Select value={formData.tier} onValueChange={(value) => handleInputChange('tier', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bronze">Bronze</SelectItem>
              <SelectItem value="silver">Silver</SelectItem>
              <SelectItem value="gold">Gold</SelectItem>
              <SelectItem value="platinum">Platinum</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="credit_limit">Credit Limit (KES)</Label>
        <Input
          id="credit_limit"
          type="number"
          value={formData.credit_limit}
          onChange={(e) => handleInputChange('credit_limit', Number(e.target.value))}
          placeholder="0"
          min="0"
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => {
            setIsAddDialogOpen(false);
            setIsEditDialogOpen(false);
            resetForm();
            setEditingCustomer(null);
          }}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : editingCustomer ? 'Update Customer' : 'Add Customer'}
        </Button>
      </div>
    </form>
  ), [formData, editingCustomer, isLoading, handleInputChange, handleSubmit, resetForm]);

  if (loading) {
    return <div>Loading customers...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Customer Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage customer accounts and information</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Customer</DialogTitle>
            </DialogHeader>
            {CustomerForm}
          </DialogContent>
        </Dialog>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Customer</DialogTitle>
            </DialogHeader>
            {CustomerForm}
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by company name, contact person, or email..."
                  value={searchTerm}
                  onChange={(e) => handleInputChange('search', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={tierFilter} onValueChange={(value) => handleInputChange('tier_filter', value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="bronze">Bronze</SelectItem>
                <SelectItem value="silver">Silver</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
                <SelectItem value="platinum">Platinum</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customer List ({filteredCustomers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Contact Person</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead>Last Order</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.company_name}</TableCell>
                    <TableCell>{customer.contact_person}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{customer.email}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(customer.customer_status)}>
                        {getStatusIcon(customer.customer_status)}
                        <span className="ml-1">{customer.customer_status}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>{customer.total_orders || 0}</TableCell>
                    <TableCell>KES {customer.total_spent?.toLocaleString() || 0}</TableCell>
                    <TableCell>
                      {customer.last_order_date ? format(new Date(customer.last_order_date), 'MMM d, yyyy') : 'Never'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedCustomer(customer);
                            setIsDetailModalOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(customer)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(customer.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredCustomers.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No customers found</h3>
              <p className="text-muted-foreground">No customers match your current filters</p>
            </div>
          )}
        </CardContent>
      </Card>

      <CustomerDetailModal
        customer={selectedCustomer}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedCustomer(null);
        }}
      />
    </div>
  );
};

export default CustomersAdmin;