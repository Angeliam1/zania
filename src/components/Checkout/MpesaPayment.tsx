import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Smartphone, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface MpesaPaymentProps {
  phone: string;
  amount: number;
  orderNumber: string;
  orderId?: string;
  onSuccess: (receipt: string) => void;
  onError: (error: string) => void;
}

const MpesaPayment: React.FC<MpesaPaymentProps> = ({ phone, amount, orderNumber, orderId, onSuccess, onError }) => {
  const [status, setStatus] = useState<'idle' | 'sending' | 'waiting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const initiateSTKPush = async () => {
    setStatus('sending');
    setStatusMessage('Sending payment request to your phone...');

    try {
      const { data, error } = await supabase.functions.invoke('mpesa-stk-push', {
        body: {
          phone,
          amount: Math.ceil(amount),
          accountReference: orderNumber,
          transactionDesc: `Payment for ${orderNumber}`,
          orderId,
        },
      });

      if (error) throw new Error(error.message);

      if (data?.ResponseCode === '0') {
        setStatus('waiting');
        setStatusMessage('Check your phone for the M-Pesa prompt. Enter your PIN to complete payment.');
        
        // Poll for payment confirmation (simplified - in production use webhooks)
        setTimeout(() => {
          toast({ title: "Payment processing", description: "We'll confirm your payment shortly." });
        }, 5000);
      } else if (data?.error) {
        throw new Error(data.error);
      } else {
        throw new Error(data?.ResponseDescription || 'Failed to initiate payment');
      }
    } catch (err) {
      setStatus('error');
      const msg = err instanceof Error ? err.message : 'Payment failed';
      setStatusMessage(msg);
      onError(msg);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-muted/20 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="font-bold text-sm">M-Pesa STK Push</p>
            <p className="text-xs text-muted-foreground">Pay directly from your phone</p>
          </div>
        </div>

        <div className="bg-card rounded-lg p-3 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Phone</span>
            <span className="font-medium">{phone}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Amount</span>
            <span className="font-bold">KSh {amount.toLocaleString()}</span>
          </div>
        </div>

        {status === 'waiting' && (
          <div className="flex items-center gap-2 p-3 bg-amber-500/10 rounded-lg">
            <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
            <p className="text-xs text-amber-700 font-medium">{statusMessage}</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex items-center gap-2 p-3 bg-emerald-500/10 rounded-lg">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <p className="text-xs text-emerald-700 font-medium">{statusMessage}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-lg">
            <AlertCircle className="w-4 h-4 text-destructive" />
            <p className="text-xs text-destructive font-medium">{statusMessage}</p>
          </div>
        )}
      </div>

      <Button
        onClick={initiateSTKPush}
        disabled={status === 'sending' || status === 'waiting'}
        className="w-full h-12 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
      >
        {status === 'sending' ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...</>
        ) : status === 'waiting' ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Waiting for PIN...</>
        ) : status === 'error' ? (
          'Retry Payment'
        ) : (
          <>
            <Smartphone className="w-4 h-4 mr-2" />
            Pay KSh {amount.toLocaleString()} via M-Pesa
          </>
        )}
      </Button>
    </div>
  );
};

export default MpesaPayment;
