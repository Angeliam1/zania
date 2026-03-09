import React from 'npm:react@18.3.1'
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Resend } from 'npm:resend@4.0.0'
import { renderAsync } from 'npm:@react-email/components@0.0.22'
import { OrderConfirmationEmail } from './_templates/order-confirmation.tsx'

const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string)

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailNotificationRequest {
  customerEmail: string;
  customerName: string;
  orderNumber: string;
  orderStatus: string;
  orderItems: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  shippingAddress: string;
  estimatedDelivery?: string;
  deliveryCode?: string;
  trackingUrl?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require authenticated user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const token = authHeader.replace('Bearer ', '');

    // Allow service-role calls (from other edge functions)
    const isServiceRole = token === serviceRoleKey;

    let callerUserId: string | null = null;

    if (!isServiceRole) {
      const supabase = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
        global: { headers: { Authorization: authHeader } },
      });

      const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
      if (claimsError || !claimsData?.claims) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      callerUserId = claimsData.claims.sub as string;
    }

    const body = await req.json();

    const {
      customerEmail,
      customerName,
      orderNumber,
      orderStatus,
      orderItems,
      totalAmount,
      shippingAddress,
      estimatedDelivery,
      deliveryCode,
      trackingUrl,
    }: EmailNotificationRequest = body;

    if (!customerEmail || !orderNumber) {
      return new Response(
        JSON.stringify({ error: 'Missing customerEmail or orderNumber' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Verify order belongs to caller (unless service-role or admin)
    if (!isServiceRole && callerUserId) {
      const { data: isAdmin } = await adminClient.rpc('is_admin', { _user_id: callerUserId });

      if (!isAdmin) {
        const { data: orderData } = await adminClient
          .from('orders')
          .select('user_id')
          .eq('order_number', orderNumber)
          .maybeSingle();

        if (!orderData || orderData.user_id !== callerUserId) {
          return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
      }
    }

    console.log('Sending email notification for order:', orderNumber, 'to:', customerEmail);

    const html = await renderAsync(
      React.createElement(OrderConfirmationEmail, {
        customerName: customerName || 'Valued Customer',
        orderNumber,
        orderStatus: orderStatus || 'confirmed',
        orderItems: orderItems || [],
        totalAmount: totalAmount || 0,
        shippingAddress: shippingAddress || '',
        estimatedDelivery,
      })
    );

    const statusLabel = (orderStatus || 'confirmed').charAt(0).toUpperCase() + (orderStatus || 'confirmed').slice(1);
    const subject = orderStatus === 'confirmed' || !orderStatus
      ? `Order Confirmed - #${orderNumber} | Digital Den`
      : `Order ${statusLabel} - #${orderNumber} | Digital Den`;

    const { data, error } = await resend.emails.send({
      from: 'Digital Den <orders@digitalden.co.ke>',
      to: [customerEmail],
      subject,
      html,
    });

    if (error) {
      console.error('Resend error:', error);
      return new Response(
        JSON.stringify({ success: false, error: error.message }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Email sent successfully:', data);

    // Create in-app notification
    try {
      const { data: orderData } = await adminClient
        .from('orders')
        .select('user_id')
        .eq('order_number', orderNumber)
        .maybeSingle();

      if (orderData?.user_id) {
        await adminClient.from('notifications').insert({
          user_id: orderData.user_id,
          title: subject,
          message: `Your order #${orderNumber} has been ${orderStatus || 'confirmed'}. ${deliveryCode ? `Delivery code: ${deliveryCode}` : ''}`,
          type: 'info',
          metadata: { order_number: orderNumber, status: orderStatus, delivery_code: deliveryCode },
        });
      }
    } catch (notifErr) {
      console.error('In-app notification failed:', notifErr);
    }

    return new Response(
      JSON.stringify({ success: true, emailId: data?.id }),
      { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  } catch (error) {
    console.error('Error sending notification:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
});
