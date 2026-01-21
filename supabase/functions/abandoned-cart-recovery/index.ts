import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CartItem {
  product_id: string;
  quantity: number;
  product_name?: string;
  product_price?: number;
  product_image?: string;
}

interface AbandonedCart {
  user_id: string;
  user_email: string;
  user_name: string;
  items: CartItem[];
  cart_total: number;
  last_updated: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendApiKey = Deno.env.get('RESEND_API_KEY');

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Starting abandoned cart recovery check...');

    // Get carts that haven't been updated in the last 2 hours
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    // Get shopping cart items with user info
    const { data: abandonedCarts, error: cartError } = await supabase
      .from('shopping_cart')
      .select(`
        user_id,
        product_id,
        quantity,
        updated_at,
        products (
          name,
          price,
          image_url
        )
      `)
      .lt('updated_at', twoHoursAgo)
      .gt('updated_at', oneDayAgo);

    if (cartError) {
      console.error('Error fetching abandoned carts:', cartError);
      throw cartError;
    }

    if (!abandonedCarts || abandonedCarts.length === 0) {
      console.log('No abandoned carts found');
      return new Response(
        JSON.stringify({ message: 'No abandoned carts found', processed: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Group carts by user
    const userCarts = new Map<string, AbandonedCart>();

    for (const item of abandonedCarts) {
      const userId = item.user_id;
      
      if (!userCarts.has(userId)) {
        // Get user info
        const { data: profile } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', userId)
          .single();

        const { data: userData } = await supabase.auth.admin.getUserById(userId);
        
        userCarts.set(userId, {
          user_id: userId,
          user_email: userData?.user?.email || '',
          user_name: profile ? `${profile.first_name} ${profile.last_name}`.trim() : 'Customer',
          items: [],
          cart_total: 0,
          last_updated: item.updated_at,
        });
      }

      const cart = userCarts.get(userId)!;
      const product = item.products as any;
      
      cart.items.push({
        product_id: item.product_id,
        quantity: item.quantity,
        product_name: product?.name || 'Unknown Product',
        product_price: product?.price || 0,
        product_image: product?.image_url || '',
      });
      
      cart.cart_total += (product?.price || 0) * item.quantity;
    }

    console.log(`Found ${userCarts.size} users with abandoned carts`);

    let emailsSent = 0;

    // Send recovery emails
    for (const [userId, cart] of userCarts) {
      if (!cart.user_email || !resendApiKey) {
        console.log(`Skipping user ${userId}: no email or API key`);
        continue;
      }

      // Check if we already sent a recovery email recently
      const { data: recentNotification } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', userId)
        .eq('type', 'abandoned_cart')
        .gt('created_at', oneDayAgo)
        .single();

      if (recentNotification) {
        console.log(`Skipping user ${userId}: already notified recently`);
        continue;
      }

      // Generate email HTML
      const itemsHtml = cart.items.map(item => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #eee;">
            <div style="display: flex; align-items: center; gap: 12px;">
              ${item.product_image ? `<img src="${item.product_image}" alt="${item.product_name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;" />` : ''}
              <div>
                <p style="margin: 0; font-weight: 500;">${item.product_name}</p>
                <p style="margin: 4px 0 0; color: #666; font-size: 14px;">Qty: ${item.quantity}</p>
              </div>
            </div>
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; font-weight: 500;">
            KSh ${(item.product_price! * item.quantity).toLocaleString()}
          </td>
        </tr>
      `).join('');

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f9fafb;">
          <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
            <div style="background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <!-- Header -->
              <div style="background: linear-gradient(135deg, #DC2626 0%, #B91C1C 100%); padding: 32px; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 24px;">Don't forget your items! 🛒</h1>
              </div>
              
              <!-- Content -->
              <div style="padding: 32px;">
                <p style="font-size: 16px; color: #374151; margin: 0 0 24px;">
                  Hi ${cart.user_name},
                </p>
                <p style="font-size: 16px; color: #374151; margin: 0 0 24px;">
                  You left some great items in your cart! Complete your purchase before they're gone.
                </p>
                
                <!-- Cart Items -->
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
                  <tbody>
                    ${itemsHtml}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td style="padding: 16px 12px; font-weight: 600; font-size: 18px;">Total</td>
                      <td style="padding: 16px 12px; text-align: right; font-weight: 600; font-size: 18px; color: #DC2626;">
                        KSh ${cart.cart_total.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>

                <!-- CTA Button -->
                <div style="text-align: center; margin: 32px 0;">
                  <a href="https://digital-den-launchpad.lovable.app" 
                     style="display: inline-block; background: linear-gradient(135deg, #DC2626 0%, #B91C1C 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                    Complete Your Order
                  </a>
                </div>

                <p style="font-size: 14px; color: #6B7280; margin: 24px 0 0; text-align: center;">
                  Need help? Reply to this email or visit our support page.
                </p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Send email via Resend
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Digital Den <noreply@digital-den.store>',
            to: cart.user_email,
            subject: `${cart.user_name}, you left items in your cart! 🛒`,
            html: emailHtml,
          }),
        });

        if (!emailRes.ok) {
          const errorText = await emailRes.text();
          console.error(`Failed to send email to ${cart.user_email}:`, errorText);
          continue;
        }

        emailsSent++;
        console.log(`Recovery email sent to ${cart.user_email}`);

        // Record the notification
        await supabase.from('notifications').insert({
          user_id: userId,
          type: 'abandoned_cart',
          title: 'Cart Reminder Sent',
          message: `Recovery email sent for ${cart.items.length} items worth KSh ${cart.cart_total.toLocaleString()}`,
          metadata: { cart_total: cart.cart_total, item_count: cart.items.length },
        });

      } catch (emailError) {
        console.error(`Email error for ${cart.user_email}:`, emailError);
      }
    }

    console.log(`Abandoned cart recovery complete. Emails sent: ${emailsSent}`);

    return new Response(
      JSON.stringify({ 
        message: 'Abandoned cart recovery complete',
        processed: userCarts.size,
        emails_sent: emailsSent,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Abandoned cart recovery error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
