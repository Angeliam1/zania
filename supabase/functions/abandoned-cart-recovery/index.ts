import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Find abandoned carts not yet emailed, updated > 2hrs ago but < 3 days ago
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();

    const { data: carts, error } = await supabase
      .from("abandoned_carts")
      .select("*")
      .eq("recovery_email_sent", false)
      .lt("last_updated", twoHoursAgo)
      .gt("last_updated", threeDaysAgo);

    if (error) throw error;

    if (!carts || carts.length === 0) {
      return new Response(
        JSON.stringify({ message: "No abandoned carts", processed: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let emailsSent = 0;

    for (const cart of carts) {
      if (!cart.email || !resendApiKey) continue;

      // Check for recent notification
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data: recent } = await supabase
        .from("notifications")
        .select("id")
        .eq("user_id", cart.user_id)
        .eq("type", "abandoned_cart")
        .gt("created_at", oneDayAgo)
        .limit(1);

      if (recent && recent.length > 0) continue;

      // Get user name
      const { data: profile } = await supabase
        .from("profiles")
        .select("first_name")
        .eq("id", cart.user_id)
        .single();

      const name = profile?.first_name || "there";
      const items = (cart.items as any[]) || [];
      const itemsHtml = items
        .map(
          (item: any) => `
        <tr>
          <td style="padding:12px;border-bottom:1px solid #eee;">
            <p style="margin:0;font-weight:500;">${item.name || "Product"}</p>
            <p style="margin:4px 0 0;color:#666;font-size:14px;">Qty: ${item.quantity || 1}</p>
          </td>
          <td style="padding:12px;border-bottom:1px solid #eee;text-align:right;font-weight:500;">
            KSh ${((item.price || 0) * (item.quantity || 1)).toLocaleString()}
          </td>
        </tr>`
        )
        .join("");

      const emailHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;margin:0;padding:0;background:#f9fafb;">
<div style="max-width:600px;margin:0 auto;padding:40px 20px;">
<div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.05);">
<div style="background:linear-gradient(135deg,#DC2626,#B91C1C);padding:32px;text-align:center;">
<h1 style="color:white;margin:0;font-size:24px;">You left something behind! 🛒</h1>
</div>
<div style="padding:32px;">
<p style="font-size:16px;color:#374151;">Hi ${name},</p>
<p style="font-size:16px;color:#374151;">Your cart is waiting — complete your purchase before these items sell out!</p>
<table style="width:100%;border-collapse:collapse;margin:24px 0;"><tbody>${itemsHtml}</tbody>
<tfoot><tr><td style="padding:16px 12px;font-weight:600;font-size:18px;">Total</td>
<td style="padding:16px 12px;text-align:right;font-weight:600;font-size:18px;color:#DC2626;">KSh ${(cart.cart_total || 0).toLocaleString()}</td></tr></tfoot></table>
<div style="text-align:center;margin:32px 0;">
<a href="https://digital-den-launchpad.lovable.app/checkout" style="display:inline-block;background:linear-gradient(135deg,#DC2626,#B91C1C);color:white;padding:16px 32px;text-decoration:none;border-radius:8px;font-weight:600;font-size:16px;">Complete Your Order →</a>
</div>
<p style="font-size:14px;color:#6B7280;text-align:center;">Free delivery on all orders 🚚</p>
</div></div></div></body></html>`;

      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendApiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: "Digital Den <onboarding@resend.dev>",
            to: cart.email,
            subject: `${name}, your cart is waiting! 🛒`,
            html: emailHtml,
          }),
        });

        if (res.ok) {
          emailsSent++;
          await supabase
            .from("abandoned_carts")
            .update({ recovery_email_sent: true })
            .eq("id", cart.id);

          await supabase.from("notifications").insert({
            user_id: cart.user_id,
            type: "abandoned_cart",
            title: "Cart Reminder Sent",
            message: `Recovery email sent for ${items.length} items worth KSh ${(cart.cart_total || 0).toLocaleString()}`,
          });
        }
      } catch (e) {
        console.error("Email error:", e);
      }
    }

    return new Response(
      JSON.stringify({ message: "Done", processed: carts.length, emails_sent: emailsSent }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Abandoned cart error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
