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
    const body = await req.json();

    // Email notification format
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

    console.log('Sending email notification for order:', orderNumber, 'to:', customerEmail);

    // Generate the email HTML using React Email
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

    // Determine subject
    const statusLabel = (orderStatus || 'confirmed').charAt(0).toUpperCase() + (orderStatus || 'confirmed').slice(1);
    const subject = orderStatus === 'confirmed' || !orderStatus
      ? `Order Confirmed - #${orderNumber} | Digital Den`
      : `Order ${statusLabel} - #${orderNumber} | Digital Den`;

    // Send email using Resend
    const { data, error } = await resend.emails.send({
      from: 'Digital Den <orders@digitalden.co.ke>',
      to: [customerEmail],
      subject,
      html,
    });

    if (error) {
      console.error('Resend error:', error);
      // Don't throw - return error gracefully
      return new Response(
        JSON.stringify({ success: false, error: error.message }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Email sent successfully:', data);

    // Also try to create in-app notification if we have a service role key
    try {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      );

      // Find user by checking orders table
      const { data: orderData } = await supabase
        .from('orders')
        .select('user_id')
        .eq('order_number', orderNumber)
        .maybeSingle();

      if (orderData?.user_id) {
        await supabase.from('notifications').insert({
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
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
});
