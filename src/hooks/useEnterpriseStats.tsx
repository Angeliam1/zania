import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface EnterpriseStats {
  activeFlashSales: number;
  failedPayments: number;
  pendingRefunds: number;
  totalStaff: number;
  recentAuditLogs: any[];
  paymentStats: {
    total: number;
    success: number;
    failed: number;
    pending: number;
  };
}

export const useEnterpriseStats = () => {
  return useQuery({
    queryKey: ['enterprise-stats'],
    queryFn: async (): Promise<EnterpriseStats> => {
      // Fetch flash sales
      const { data: flashSales } = await supabase
        .from('flash_sales')
        .select('id')
        .eq('is_active', true);

      // Fetch payment logs
      const { data: paymentLogs } = await supabase
        .from('payment_logs')
        .select('status')
        .order('created_at', { ascending: false })
        .limit(100);

      // Fetch staff count
      const { data: staff } = await supabase
        .from('staff')
        .select('id')
        .eq('status', 'active');

      // Fetch recent audit logs
      const { data: auditLogs } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      const paymentStats = {
        total: paymentLogs?.length || 0,
        success: paymentLogs?.filter(p => p.status === 'success').length || 0,
        failed: paymentLogs?.filter(p => p.status === 'failed').length || 0,
        pending: paymentLogs?.filter(p => p.status === 'pending').length || 0,
      };

      return {
        activeFlashSales: flashSales?.length || 0,
        failedPayments: paymentStats.failed,
        pendingRefunds: paymentLogs?.filter(p => p.status === 'refunded').length || 0,
        totalStaff: staff?.length || 0,
        recentAuditLogs: auditLogs || [],
        paymentStats,
      };
    },
    refetchInterval: 60000, // Refresh every minute
  });
};
