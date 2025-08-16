import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationRequest {
  orderId: string;
  newStatus: string;
  customerEmail?: string;
  customerPhone?: string;
  customerName?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { orderId, newStatus, customerEmail, customerPhone, customerName }: NotificationRequest = await req.json();

    console.log('Processing notification for order:', orderId, 'status:', newStatus);

    // Get order details
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError) {
      throw new Error('Order not found: ' + orderError.message);
    }

    // Generate delivery code if status is 'out_for_delivery'
    let deliveryCode = null;
    if (newStatus === 'out_for_delivery') {
      deliveryCode = Math.random().toString(36).substr(2, 8).toUpperCase();
      
      // Update order with delivery code
      const { error: updateError } = await supabase
        .from('orders')
        .update({ delivery_code: deliveryCode })
        .eq('id', orderId);

      if (updateError) {
        console.error('Failed to update delivery code:', updateError);
      }
    }

    // Create notification message
    let message = '';
    let title = '';
    
    switch (newStatus) {
      case 'confirmed':
        title = 'Order Confirmed';
        message = `Your order #${order.order_number} has been confirmed and is being prepared.`;
        break;
      case 'processing':
        title = 'Order Processing';
        message = `Your order #${order.order_number} is now being processed.`;
        break;
      case 'shipped':
        title = 'Order Shipped';
        message = `Your order #${order.order_number} has been shipped and is on its way!`;
        break;
      case 'out_for_delivery':
        title = 'Out for Delivery';
        message = `Your order #${order.order_number} is out for delivery! Delivery code: ${deliveryCode}. Please share this code with the delivery person.`;
        break;
      case 'delivered':
        title = 'Order Delivered';
        message = `Your order #${order.order_number} has been delivered! Thank you for shopping with us.`;
        break;
      case 'cancelled':
        title = 'Order Cancelled';
        message = `Your order #${order.order_number} has been cancelled. If you have any questions, please contact support.`;
        break;
      default:
        title = 'Order Update';
        message = `Your order #${order.order_number} status has been updated to ${newStatus}.`;
    }

    // For demo purposes, we'll log the notification
    // In production, you would integrate with SMS/Email services like Twilio, SendGrid, etc.
    console.log('=== ORDER NOTIFICATION ===');
    console.log('Customer:', customerName || 'Unknown');
    console.log('Email:', customerEmail || 'N/A');
    console.log('Phone:', customerPhone || 'N/A');
    console.log('Title:', title);
    console.log('Message:', message);
    if (deliveryCode) {
      console.log('Delivery Code:', deliveryCode);
    }
    console.log('==========================');

    // You would implement actual SMS/Email sending here
    // Example with a hypothetical SMS service:
    /*
    if (customerPhone) {
      await sendSMS(customerPhone, message);
    }
    
    if (customerEmail) {
      await sendEmail(customerEmail, title, message);
    }
    */

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Notification sent successfully',
        deliveryCode: deliveryCode
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );

  } catch (error) {
    console.error('Error sending notification:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  }
});