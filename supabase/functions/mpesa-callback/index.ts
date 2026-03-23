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

    if (ResultCode === 0 && CallbackMetadata) {
      const items = CallbackMetadata.Item;
      const amount = items.find((i: any) => i.Name === 'Amount')?.Value;
      const mpesaReceipt = items.find((i: any) => i.Name === 'MpesaReceiptNumber')?.Value;
      const phone = items.find((i: any) => i.Name === 'PhoneNumber')?.Value;

      // Log successful payment
      await supabase.from('payment_logs').insert({
        amount,
        payment_method: 'mpesa',
        status: 'completed',
        mpesa_receipt: mpesaReceipt,
        transaction_id: CheckoutRequestID,
        metadata: { phone, result_desc: ResultDesc },
      });

      // Commission split: find order and credit vendor wallet
      // Look up order by matching the checkout request or recent pending orders
      const { data: recentOrders } = await supabase
        .from('orders')
        .select('id, items, total_amount, status')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(10);

      if (recentOrders && recentOrders.length > 0) {
        // Match by amount
        const matchedOrder = recentOrders.find((o: any) => Math.abs(Number(o.total_amount) - amount) < 1);
        
        if (matchedOrder) {
          // Update order status to processing
          await supabase.from('orders').update({ status: 'processing', payment_method: 'mpesa' }).eq('id', matchedOrder.id);
          
          // Update payment log with order reference
          await supabase.from('payment_logs').update({ order_id: matchedOrder.id }).eq('transaction_id', CheckoutRequestID);

          // Split commission to vendors
          const orderItems = Array.isArray(matchedOrder.items) ? matchedOrder.items : [];
          const vendorTotals: Record<string, number> = {};

          for (const item of orderItems) {
            const productId = item.productId || item.product_id;
            if (!productId) continue;

            const { data: product } = await supabase
              .from('products')
              .select('vendor_id, price')
              .eq('id', productId)
              .maybeSingle();

            if (product?.vendor_id) {
              const itemTotal = (item.price || product.price) * (item.quantity || 1);
              vendorTotals[product.vendor_id] = (vendorTotals[product.vendor_id] || 0) + itemTotal;
            }
          }

          // Credit vendor wallets after commission deduction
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

      console.log(`✅ M-Pesa payment received: ${mpesaReceipt} - KSh ${amount}`);
    } else {
      await supabase.from('payment_logs').insert({
        amount: 0,
        payment_method: 'mpesa',
        status: 'failed',
        transaction_id: CheckoutRequestID,
        metadata: { result_code: ResultCode, result_desc: ResultDesc },
      });

      console.log(`❌ M-Pesa payment failed: ${ResultDesc}`);
    }

    return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Callback error:', error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: corsHeaders });
  }
});
