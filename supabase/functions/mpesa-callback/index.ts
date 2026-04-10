import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { Body } = body;

    if (!Body?.stkCallback) {
      return new Response(JSON.stringify({ error: 'Invalid callback' }), { status: 400, headers: corsHeaders });
    }

    const { ResultCode, ResultDesc, CheckoutRequestID, CallbackMetadata } = Body.stkCallback;

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // IDEMPOTENCY CHECK: If we already processed this CheckoutRequestID, skip
    const { data: existingLog } = await supabase
      .from('payment_logs')
      .select('id, status')
      .eq('transaction_id', CheckoutRequestID)
      .in('status', ['completed', 'failed'])
      .maybeSingle();

    if (existingLog) {
      console.log(`⏭ Duplicate callback for ${CheckoutRequestID}, already ${existingLog.status}. Skipping.`);
      return new Response(JSON.stringify({ success: true, duplicate: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (ResultCode === 0 && CallbackMetadata) {
      const items = CallbackMetadata.Item;
      const amount = items.find((i: any) => i.Name === 'Amount')?.Value;
      const mpesaReceipt = items.find((i: any) => i.Name === 'MpesaReceiptNumber')?.Value;
      const phone = items.find((i: any) => i.Name === 'PhoneNumber')?.Value;

      // Look up the pending payment_log by CheckoutRequestID to find the order_id
      const { data: pendingLog } = await supabase
        .from('payment_logs')
        .select('id, order_id')
        .eq('transaction_id', CheckoutRequestID)
        .eq('status', 'pending')
        .maybeSingle();

      const orderId = pendingLog?.order_id;

      if (pendingLog) {
        // Update existing pending log to completed
        await supabase.from('payment_logs').update({
          status: 'completed',
          amount,
          mpesa_receipt: mpesaReceipt,
          metadata: { phone, result_desc: ResultDesc },
        }).eq('id', pendingLog.id);
      } else {
        // No pending log found — create one (fallback)
        await supabase.from('payment_logs').insert([{
          amount,
          payment_method: 'mpesa',
          status: 'completed',
          mpesa_receipt: mpesaReceipt,
          transaction_id: CheckoutRequestID,
          order_id: orderId,
          metadata: { phone, result_desc: ResultDesc },
        }]);
      }

      if (orderId) {
        // Confirm the order
        await supabase.from('orders').update({
          status: 'confirmed',
          payment_method: 'mpesa',
        }).eq('id', orderId).eq('status', 'pending');

        // Commission split using order_items (relational, not JSONB)
        const { data: orderItems } = await supabase
          .from('order_items')
          .select('product_id, vendor_id, price, quantity, line_total')
          .eq('order_id', orderId);

        if (orderItems && orderItems.length > 0) {
          const vendorTotals: Record<string, number> = {};
          for (const item of orderItems) {
            if (item.vendor_id) {
              const itemTotal = item.line_total || (item.price * item.quantity);
              vendorTotals[item.vendor_id] = (vendorTotals[item.vendor_id] || 0) + itemTotal;
            }
          }

          for (const [vendorId, total] of Object.entries(vendorTotals)) {
            const { data: vendor } = await supabase
              .from('vendors')
              .select('commission_rate, wallet_balance, total_sales')
              .eq('id', vendorId)
              .maybeSingle();

            if (vendor) {
              const commissionRate = vendor.commission_rate || 10;
              const vendorShare = total * (1 - commissionRate / 100);

              await supabase.from('vendors').update({
                wallet_balance: (vendor.wallet_balance || 0) + vendorShare,
                total_sales: (vendor.total_sales || 0) + total,
              }).eq('id', vendorId);
            }
          }
        }
      }

      console.log(`✅ M-Pesa payment received: ${mpesaReceipt} - KSh ${amount} - Order: ${orderId || 'unlinked'}`);
    } else {
      // Payment failed
      const { data: pendingLog } = await supabase
        .from('payment_logs')
        .select('id')
        .eq('transaction_id', CheckoutRequestID)
        .eq('status', 'pending')
        .maybeSingle();

      if (pendingLog) {
        await supabase.from('payment_logs').update({
          status: 'failed',
          metadata: { result_code: ResultCode, result_desc: ResultDesc },
        }).eq('id', pendingLog.id);
      } else {
        await supabase.from('payment_logs').insert([{
          amount: 0,
          payment_method: 'mpesa',
          status: 'failed',
          transaction_id: CheckoutRequestID,
          metadata: { result_code: ResultCode, result_desc: ResultDesc },
        }]);
      }

      console.log(`❌ M-Pesa payment failed: ${ResultDesc}`);
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Callback error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
