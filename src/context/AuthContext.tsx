import React, { createContext, useContext, useState, useEffect } from 'react';
import { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Order } from '@/types';

interface Profile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  phone?: string | null;
  balance?: number;
  county?: string | null;
  city?: string | null;
  address?: string | null;
  landmarks?: string | null;
}

interface AuthContextType {
  user: SupabaseUser | null;
  profile: Profile | null;
  session: Session | null;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  register: (firstName: string, lastName: string, email: string, password: string, addressInfo?: { phone?: string; county?: string; city?: string; address?: string; landmarks?: string }) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  orders: Order[];
  fetchOrders: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Fetch user profile immediately
          const fetchProfile = async () => {
            const { data: profileData } = await supabase
              .from('profiles')
              .select('id, first_name, last_name, phone, balance, county, city, address, landmarks')
              .eq('id', session.user.id)
              .single();
            
            setProfile(profileData);
          };
          fetchProfile();
        } else {
          setProfile(null);
          setOrders([]);
        }
        setLoading(false);
      }
    );

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      return { error: error.message };
    }
    
    return {};
  };

  const register = async (firstName: string, lastName: string, email: string, password: string, addressInfo?: { phone?: string; county?: string; city?: string; address?: string; landmarks?: string }): Promise<{ error?: string }> => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          first_name: firstName,
          last_name: lastName,
          phone: addressInfo?.phone,
          county: addressInfo?.county,
          city: addressInfo?.city,
          address: addressInfo?.address,
          landmarks: addressInfo?.landmarks,
        }
      }
    });
    
    if (error) {
      return { error: error.message };
    }
    
    return {};
  };

  const logout = async (): Promise<void> => {
    await supabase.auth.signOut();
  };

  const fetchOrders = async (): Promise<void> => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setOrders(data as any); // Use database orders directly
    }
  };

  const refreshProfile = async (): Promise<void> => {
    if (!user) return;
    
    const { data: profileData } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, phone, balance, county, city, address, landmarks')
      .eq('id', user.id)
      .single();
    
    setProfile(profileData);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      session, 
      login, 
      register, 
      logout, 
      orders, 
      fetchOrders,
      refreshProfile,
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
};