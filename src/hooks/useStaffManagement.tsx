import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface Staff {
  id: string;
  user_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  status: string;
  last_login: string | null;
  created_at: string;
  updated_at: string;
  staff_roles?: any[];
}

export interface Role {
  id: string;
  role_name: string;
  description: string | null;
}

export const useStaffManagement = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStaff = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('staff')
        .select(`
          *,
          staff_roles (
            role_id,
            roles (
              id,
              role_name,
              description
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStaff(data || []);
    } catch (error: any) {
      console.error('Error fetching staff:', error);
      toast({ title: 'Error', description: 'Failed to load staff members', variant: 'destructive' });
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('roles')
        .select('*')
        .order('role_name');

      if (error) throw error;
      setRoles(data || []);
    } catch (error: any) {
      console.error('Error fetching roles:', error);
    }
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchStaff(), fetchRoles()]);
    setLoading(false);
  }, [fetchStaff, fetchRoles]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const createStaff = async (data: {
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    role_ids?: string[];
  }) => {
    const { role_ids, ...staffData } = data;
    
    const { data: newStaff, error } = await supabase
      .from('staff')
      .insert([{ ...staffData, name: `${staffData.first_name} ${staffData.last_name}` }])
      .select()
      .single();

    if (error) throw error;

    // Assign roles if provided
    if (role_ids && role_ids.length > 0) {
      const roleAssignments = role_ids.map(roleId => ({
        staff_id: newStaff.id,
        role_id: roleId,
      }));

      const { error: roleError } = await supabase
        .from('staff_roles')
        .insert(roleAssignments);

      if (roleError) console.error('Error assigning roles:', roleError);
    }

    return newStaff;
  };

  const updateStaff = async (staffId: string, data: Partial<Staff> & { role_ids?: string[] }) => {
    const { role_ids, staff_roles, ...staffData } = data as any;

    if (Object.keys(staffData).length > 0) {
      const { error } = await supabase
        .from('staff')
        .update(staffData)
        .eq('id', staffId);

      if (error) throw error;
    }

    // Update roles if provided
    if (role_ids !== undefined) {
      // Remove existing roles
      await supabase
        .from('staff_roles')
        .delete()
        .eq('staff_id', staffId);

      // Add new roles
      if (role_ids.length > 0) {
        const roleAssignments = role_ids.map(roleId => ({
          staff_id: staffId,
          role_id: roleId,
        }));

        const { error: roleError } = await supabase
          .from('staff_roles')
          .insert(roleAssignments);

        if (roleError) throw roleError;
      }
    }
  };

  const assignRole = async (staffId: string, roleId: string) => {
    const { error } = await supabase
      .from('staff_roles')
      .insert([{ staff_id: staffId, role_id: roleId }]);

    if (error) throw error;
  };

  const removeRole = async (staffId: string, roleId: string) => {
    const { error } = await supabase
      .from('staff_roles')
      .delete()
      .eq('staff_id', staffId)
      .eq('role_id', roleId);

    if (error) throw error;
  };

  return {
    staff,
    roles,
    loading,
    createStaff,
    updateStaff,
    assignRole,
    removeRole,
    refetch: fetchAll,
  };
};
