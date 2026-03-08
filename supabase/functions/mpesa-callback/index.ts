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

      console.log(`✅ M-Pesa payment received: ${mpesaReceipt} - KSh ${amount}`);
    } else {
      // Log failed payment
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
