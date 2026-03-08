import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface SavedAddress {
  id: string;
  user_id: string;
  label: string;
  full_name: string;
  phone: string | null;
  county: string;
  city: string;
  address: string;
  landmarks: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export const useSavedAddresses = () => {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAddresses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('saved_addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false });
      if (!error && data) setAddresses(data as SavedAddress[]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchAddresses(); }, [fetchAddresses]);

  const addAddress = async (address: Omit<SavedAddress, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!user) return;
    // If setting as default, unset others first
    if (address.is_default) {
      await supabase.from('saved_addresses').update({ is_default: false }).eq('user_id', user.id);
    }
    const { error } = await supabase.from('saved_addresses').insert([{ ...address, name: address.full_name || '', user_id: user.id }]);
    if (error) throw error;
    await fetchAddresses();
  };

  const updateAddress = async (id: string, updates: Partial<SavedAddress>) => {
    if (!user) return;
    if (updates.is_default) {
      await supabase.from('saved_addresses').update({ is_default: false }).eq('user_id', user.id);
    }
    const { error } = await supabase.from('saved_addresses').update(updates).eq('id', id);
    if (error) throw error;
    await fetchAddresses();
  };

  const deleteAddress = async (id: string) => {
    const { error } = await supabase.from('saved_addresses').delete().eq('id', id);
    if (error) throw error;
    await fetchAddresses();
  };

  const getDefaultAddress = () => addresses.find(a => a.is_default) || addresses[0] || null;

  return { addresses, loading, addAddress, updateAddress, deleteAddress, getDefaultAddress, fetchAddresses };
};
