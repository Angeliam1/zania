import React from 'npm:react@18.3.1'
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Resend } from 'npm:resend@4.0.0'
import { renderAsync } from 'npm:@react-email/components@0.0.22'
import { OrderConfirmationEmail } from './_templates/order-confirmation.tsx'

const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string)

const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://adecb1b3-335c-4159-a75c-4034a9639d5e.lovableproject.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationRequest {
  orderId: string;
  newStatus: string;
  customerEmail?: string;
  customerPhone?: string;
  customerName?: string;
  isNewOrder?: boolean;
}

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
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authorization required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Create client with user token for RLS
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        },
        global: {
          headers: {
            authorization: authHeader
          }
        }
      }
    );

    // Verify user is admin
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid authentication' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const { data: profile } = await userClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Service role client for operations that bypass RLS
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    const body = await req.json();
    
    // Check if this is the new email format or legacy format
    if (body.customerEmail && body.orderNumber && body.orderStatus && body.orderItems) {
      // New email notification format
      const {
        customerEmail,
        customerName,
        orderNumber,
        orderStatus,
        orderItems,
        totalAmount,
        shippingAddress,
        estimatedDelivery
      }: EmailNotificationRequest = body;

      console.log('Sending email notification for order:', orderNumber);

      // Generate the email HTML using React Email
      const html = await renderAsync(
        React.createElement(OrderConfirmationEmail, {
          customerName,
          orderNumber,
          orderStatus,
          orderItems,
          totalAmount,
          shippingAddress,
          estimatedDelivery,
        })
      );

      // Send email using Resend
      const { data, error } = await resend.emails.send({
        from: 'Digital Den <orders@digitalden.co.ke>',
        to: [customerEmail],
        subject: `Order ${orderStatus.charAt(0).toUpperCase() + orderStatus.slice(1)} - #${orderNumber}`,
        html,
      });

      if (error) {
        console.error('Resend error:', error);
        throw new Error(`Failed to send email: ${error.message}`);
      }

      console.log('Email sent successfully:', data);

      return new Response(
        JSON.stringify({ success: true, emailId: data?.id }),
        {
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // Legacy notification format
    const { orderId, newStatus, customerEmail, customerPhone, customerName, isNewOrder }: NotificationRequest = body;

    // Validate newStatus
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Invalid status: ${newStatus}`);
    }

    // Validate status transition using user client (respects RLS)
    const { data: currentOrder } = await userClient
      .from('orders')
      .select('status')
      .eq('id', orderId)
      .single();

    if (currentOrder) {
      const { data: isValidTransition } = await userClient.rpc('validate_order_status_transition', {
        old_status: currentOrder.status,
        new_status: newStatus
      });

      if (!isValidTransition) {
        throw new Error(`Invalid status transition from ${currentOrder.status} to ${newStatus}`);
      }
    }

    console.log('Processing notification for order:', orderId, 'status:', newStatus);

    // Get order details using service role for operations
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

    // Create customer notification in database
    const { error: customerNotificationError } = await supabase
      .from('notifications')
      .insert({
        user_id: order.user_id,
        title: title,
        message: message,
        type: 'info',
        metadata: {
          order_id: orderId,
          order_number: order.order_number,
          delivery_code: deliveryCode
        }
      });

    if (customerNotificationError) {
      console.error('Failed to create customer notification:', customerNotificationError);
    }

    // If this is a new order, send notification to all admins
    if (isNewOrder) {
      const { data: adminProfiles } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'admin');

      if (adminProfiles && adminProfiles.length > 0) {
        const adminNotifications = adminProfiles.map(admin => ({
          user_id: admin.id,
          title: 'New Order Received',
          message: `New order #${order.order_number} from ${customerName || 'Customer'} for KSh ${order.total_amount}`,
          type: 'info',
          metadata: {
            order_id: orderId,
            order_number: order.order_number,
            customer_name: customerName,
            total_amount: order.total_amount
          }
        }));

        const { error: adminNotificationError } = await supabase
          .from('notifications')
          .insert(adminNotifications);

        if (adminNotificationError) {
          console.error('Failed to create admin notifications:', adminNotificationError);
        }
      }
    }

    // Secure logging without PII
    console.log('=== ORDER NOTIFICATION ===');
    console.log('Order:', order.order_number);
    console.log('Title:', title);
    console.log('Status:', newStatus);
    if (deliveryCode) {
      console.log('Delivery Code:', deliveryCode);
    }
    console.log('==========================');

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