import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Banner {
  id: string;
  title: string | null;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
  display_order: number | null;
  is_active: boolean | null;
}

export const useBanners = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBanners = async () => {
    try {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .eq('is_active', true)
        .order('display_order');

      if (error) throw error;
      setBanners(data || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  return { banners, loading, refetch: fetchBanners };
};

export const useAdminBanners = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBanners = async () => {
    try {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .order('display_order');

      if (error) throw error;
      setBanners(data || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const createBanner = async (banner: { image_url: string; title?: string; subtitle?: string; link_url?: string; display_order?: number }) => {
    const { error } = await supabase.from('banners').insert([banner]);
    if (error) throw error;
    await fetchBanners();
  };

  const updateBanner = async (id: string, updates: Partial<Banner>) => {
    const { error } = await supabase.from('banners').update(updates).eq('id', id);
    if (error) throw error;
    await fetchBanners();
  };

  const deleteBanner = async (id: string) => {
    const { error } = await supabase.from('banners').delete().eq('id', id);
    if (error) throw error;
    await fetchBanners();
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  return { banners, loading, createBanner, updateBanner, deleteBanner, refetch: fetchBanners };
};
