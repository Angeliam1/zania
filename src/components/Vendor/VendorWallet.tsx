import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Wallet, ArrowDownToLine, Smartphone, Building, Loader2, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface VendorWalletProps {
  vendor: any;
  payouts: any[];
  onRefresh: () => void;
}

const VendorWallet: React.FC<VendorWalletProps> = ({ vendor, payouts, onRefresh }) => {
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const commissionRate = vendor.commission_rate || 10;
  const totalSales = vendor.total_sales || 0;
  const walletBalance = vendor.wallet_balance || (totalSales * (1 - commissionRate / 100));
  const totalWithdrawn = vendor.total_withdrawn || 0;
  const availableBalance = Math.max(0, walletBalance - totalWithdrawn);
  const payoutMethod = vendor.payout_method === 'bank' ? 'Bank Transfer' : 'M-Pesa';

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount < 100) {
      toast({ title: 'Minimum withdrawal is KSh 100', variant: 'destructive' });
      return;
    }
    if (amount > availableBalance) {
      toast({ title: 'Insufficient balance', variant: 'destructive' });
      return;
    }

    setWithdrawing(true);
    try {
      const { error } = await supabase.from('vendor_payouts').insert({
        vendor_id: vendor.id,
        amount,
        payout_method: vendor.payout_method || 'mpesa',
        payout_details: {
          phone: vendor.payout_phone || vendor.phone,
          bank_name: vendor.bank_name,
          bank_account: vendor.bank_account,
        },
        status: 'pending',
      });
      if (error) throw error;
      toast({ title: 'Withdrawal requested', description: `KSh ${amount.toLocaleString()} will be processed within 24-48 hours.` });
      setWithdrawAmount('');
      onRefresh();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
          <CardContent className="p-4 text-center">
            <Wallet className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
            <p className="text-[10px] text-muted-foreground font-medium">Available Balance</p>
            <p className="text-xl font-black text-emerald-600">KSh {availableBalance.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-[10px] text-muted-foreground font-medium">Total Earned</p>
            <p className="text-lg font-bold">KSh {walletBalance.toLocaleString()}</p>
            <p className="text-[9px] text-muted-foreground">After {commissionRate}% commission</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-[10px] text-muted-foreground font-medium">Total Withdrawn</p>
            <p className="text-lg font-bold">KSh {totalWithdrawn.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Withdraw Form */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <h4 className="text-sm font-bold flex items-center gap-2">
            <ArrowDownToLine className="w-4 h-4" /> Request Withdrawal
          </h4>
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-2.5">
            {vendor.payout_method === 'bank' ? (
              <><Building className="w-4 h-4 shrink-0" /> Payout via Bank Transfer</>
            ) : (
              <><Smartphone className="w-4 h-4 shrink-0" /> Payout via M-Pesa to {vendor.payout_phone || vendor.phone}</>
            )}
          </div>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="Amount (min KSh 100)"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleWithdraw} disabled={withdrawing} className="rounded-xl bg-emerald-600 hover:bg-emerald-700">
              {withdrawing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Withdraw'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payout History */}
      <div>
        <h4 className="text-sm font-bold mb-2">Payout History</h4>
        {payouts.length === 0 ? (
          <Card><CardContent className="text-center py-6">
            <p className="text-sm text-muted-foreground">No payouts yet</p>
          </CardContent></Card>
        ) : (
          <div className="space-y-2">
            {payouts.map((p: any) => (
              <Card key={p.id}>
                <CardContent className="p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">KSh {Number(p.amount).toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(p.created_at).toLocaleDateString()} · {p.payout_method === 'bank' ? 'Bank' : 'M-Pesa'}
                    </p>
                  </div>
                  <Badge
                    variant={p.status === 'completed' ? 'default' : p.status === 'failed' ? 'destructive' : 'secondary'}
                    className="text-[10px]"
                  >
                    {p.status === 'completed' && <CheckCircle className="w-3 h-3 mr-1" />}
                    {p.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorWallet;
