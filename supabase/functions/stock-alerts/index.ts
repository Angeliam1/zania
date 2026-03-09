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
    // Require authentication + admin or service-role
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Check if it's the service role key or anon key (for cron jobs)
    const token = authHeader.replace("Bearer ", "");
    const isServiceRole = token === serviceRoleKey;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const isCronCall = token === anonKey;

    if (!isServiceRole && !isCronCall) {
      // Verify JWT and check admin role
      const supabase = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: authHeader } },
      });

      const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
      if (claimsError || !claimsData?.claims) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const userId = claimsData.claims.sub;
      const adminClient = createClient(supabaseUrl, serviceRoleKey);
      const { data: isAdmin } = await adminClient.rpc("is_admin", { _user_id: userId });
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Admin access required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: lowStockProducts, error } = await supabase
      .from("products")
      .select("id, name, stock_quantity, min_stock_level, sku, category")
      .eq("is_active", true)
      .not("stock_quantity", "is", null);

    if (error) throw error;

    const alertProducts = (lowStockProducts || []).filter(
      (p) => (p.stock_quantity ?? 0) <= (p.min_stock_level ?? 5)
    );

    if (alertProducts.length === 0) {
      return new Response(
        JSON.stringify({ message: "No low stock items", count: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const itemsList = alertProducts
      .map(
        (p) =>
          `• ${p.name} (SKU: ${p.sku || "N/A"}) — ${p.stock_quantity} left (min: ${p.min_stock_level})`
      )
      .join("\n");

    const { data: adminRoles } = await supabase
      .from("roles")
      .select("id")
      .eq("role_name", "admin")
      .single();

    if (adminRoles) {
      const { data: adminUsers } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role_id", adminRoles.id)
        .eq("is_active", true);

      if (adminUsers && adminUsers.length > 0) {
        const notifications = adminUsers.map((u) => ({
          user_id: u.user_id,
          title: `⚠️ Low Stock Alert: ${alertProducts.length} items`,
          message: `The following products are below minimum stock levels:\n${itemsList}`,
          type: "stock_alert",
          action_url: "/admin?tab=inventory",
        }));

        await supabase.from("notifications").insert(notifications);
      }
    }

    try {
      const emailBody = `
🚨 LOW STOCK ALERT — Digital Den

${alertProducts.length} product(s) are below minimum stock levels:

${itemsList}

Please restock these items to avoid stockouts.

— Digital Den Inventory System
      `.trim();

      const resendKey = Deno.env.get("RESEND_API_KEY");
      if (resendKey) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Digital Den <onboarding@resend.dev>",
            to: ["michaelmwangi2@gmail.com"],
            subject: `⚠️ Low Stock Alert: ${alertProducts.length} items need restocking`,
            text: emailBody,
          }),
        });
      }
    } catch (emailErr) {
      console.error("Email alert failed:", emailErr);
    }

    return new Response(
      JSON.stringify({
        message: `Alerts sent for ${alertProducts.length} low-stock items`,
        count: alertProducts.length,
        products: alertProducts.map((p) => ({
          name: p.name,
          stock: p.stock_quantity,
          min: p.min_stock_level,
        })),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Stock alert error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
