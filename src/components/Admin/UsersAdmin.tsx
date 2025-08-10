import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Users, Search, UserPlus, Edit, Shield, ShieldCheck } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

const UsersAdmin = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAllUsers = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setAllUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAllUsers();
  }, [fetchAllUsers]);

  const handleInputChange = useCallback((field: string, value: string) => {
    if (field === 'search') {
      setSearchTerm(value);
    } else if (field === 'role') {
      setRoleFilter(value);
    }
  }, []);

  const updateUserRole = useCallback(async (userId: string, newRole: string) => {
    setIsLoading(true);
    try {
      // Rate limiting check for role changes
      const { data: rateLimitCheck } = await supabase.rpc('check_rate_limit', {
        action_name: 'role_change',
        max_attempts: 3,
        window_minutes: 60
      });

      if (!rateLimitCheck) {
        toast({
          title: "Rate Limited",
          description: "Too many role changes. Please wait before trying again.",
          variant: "destructive",
        });
        return;
      }

      // Use the admin-only policy for role updates
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole as 'admin' | 'manager' | 'cashier', updated_at: new Date().toISOString() })
        .eq('id', userId);

      if (error) {
        if (error.code === '42501') {
          toast({
            title: "Authorization Error",
            description: "You don't have permission to update user roles",
            variant: "destructive",
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Success!",
        description: "User role updated successfully",
      });

      fetchAllUsers();
      setIsUserDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to update user role",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [fetchAllUsers]);

  const getRoleColor = useCallback((role: string) => {
    const colors = {
      admin: 'bg-red-100 text-red-800',
      owner: 'bg-purple-100 text-purple-800',
      manager: 'bg-blue-100 text-blue-800',
      cashier: 'bg-green-100 text-green-800',
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  }, []);

  const getRoleIcon = useCallback((role: string) => {
    if (role === 'admin' || role === 'owner') {
      return <ShieldCheck className="h-4 w-4" />;
    }
    return <Shield className="h-4 w-4" />;
  }, []);

  const filteredUsers = useMemo(() => {
    return allUsers.filter(user => {
      const matchesSearch = user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [allUsers, searchTerm, roleFilter]);

  const UserDetailsDialog = useMemo(() => (
    <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
        </DialogHeader>
        {selectedUser && (
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <p className="text-sm">{selectedUser.first_name} {selectedUser.last_name}</p>
            </div>
            
            <div>
              <Label>User ID</Label>
              <p className="text-xs text-muted-foreground font-mono">{selectedUser.id}</p>
            </div>

            <div>
              <Label>Current Role</Label>
              <div className="mt-1">
                <Badge className={getRoleColor(selectedUser.role)}>
                  {getRoleIcon(selectedUser.role)}
                  <span className="ml-1">{selectedUser.role}</span>
                </Badge>
              </div>
            </div>

            <div>
              <Label>Member Since</Label>
              <p className="text-sm">{format(new Date(selectedUser.created_at), 'MMMM dd, yyyy')}</p>
            </div>

            <div>
              <Label>Update Role</Label>
              <Select 
                value={selectedUser.role} 
                onValueChange={(value) => updateUserRole(selectedUser.id, value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cashier">Cashier</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  ), [isUserDialogOpen, selectedUser, getRoleColor, getRoleIcon, updateUserRole]);

  if (loading) {
    return <div>Loading users...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage admin users and permissions</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by name or user ID..."
                  value={searchTerm}
                  onChange={(e) => handleInputChange('search', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={roleFilter} onValueChange={(value) => handleInputChange('role', value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="owner">Owner</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="cashier">Cashier</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Admin Users ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>User ID</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      {user.first_name} {user.last_name}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {user.id.substring(0, 8)}...
                    </TableCell>
                    <TableCell>
                      <Badge className={getRoleColor(user.role)}>
                        {getRoleIcon(user.role)}
                        <span className="ml-1">{user.role}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>{format(new Date(user.created_at), 'MMM dd, yyyy')}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedUser(user);
                          setIsUserDialogOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredUsers.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No users found</h3>
              <p className="text-muted-foreground">No users match your current filters</p>
            </div>
          )}
        </CardContent>
      </Card>

      {UserDetailsDialog}
    </div>
  );
};

export default UsersAdmin;