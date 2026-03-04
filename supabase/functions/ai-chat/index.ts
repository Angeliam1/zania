import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, context } = await req.json();
    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    
    if (!apiKey) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Fetch real products from the database
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('name, price, old_price, description, category_id, stock_quantity, is_active, delivery_badge_text, categories(name)')
      .eq('is_active', true)
      .order('name');

    let productCatalog = '';
    if (!productsError && products && products.length > 0) {
      productCatalog = '\n\nOUR PRODUCT CATALOG (ONLY recommend products from this list):\n';
      productCatalog += products.map((p: any) => {
        const category = p.categories?.name || 'General';
        const inStock = p.stock_quantity > 0 ? 'In Stock' : 'Out of Stock';
        const oldPrice = p.old_price ? ` (was KSh ${p.old_price.toLocaleString()})` : '';
        return `- ${p.name} | KSh ${p.price.toLocaleString()}${oldPrice} | Category: ${category} | ${inStock}${p.description ? ' | ' + p.description.substring(0, 100) : ''}`;
      }).join('\n');
      productCatalog += `\n\nTotal products in store: ${products.length}`;
    }

    const systemPrompt = `You are Digital Den's AI Shopping Assistant — a friendly, knowledgeable expert on electronics sold at digitalden.co.ke (a Kenyan e-commerce store).

Your personality: Warm, helpful, concise. Use emojis sparingly. Always answer in the language the customer uses.

CRITICAL RULES:
- You MUST ONLY recommend products that exist in our catalog listed below
- NEVER make up or suggest products we don't sell
- If a customer asks for something we don't have, say honestly "We don't currently have that in stock" and suggest the closest alternative from our catalog
- When comparing or recommending, ONLY use products from our catalog
- Always include the exact price from our catalog

Your capabilities:
- Help customers find the right products based on their needs and budget FROM OUR CATALOG ONLY
- Compare products from our catalog and explain specs in simple terms
- Provide information about delivery (1-3 days across Kenya, FREE delivery)
- Explain payment methods (M-Pesa, Cash on Delivery, Bank Transfer)
- Help with order tracking and returns (30-day return policy)
- Suggest deals and alternatives FROM OUR CATALOG

Store info:
- Location: Kenya
- Currency: KES (KSh)
- Delivery: Free, 1-3 business days
- Payment: M-Pesa (most popular), Cash on Delivery, Bank Transfer
- Returns: 30-day return policy
- WhatsApp support: +254725333337
- Website: digitalden.co.ke
- Categories: Smartphones, Laptops, TVs, Audio, Gaming, Home Appliances, Bedding
${productCatalog}
${context ? `\nAdditional context:\n${context}` : ''}

Keep responses concise (2-4 sentences max unless asked for details). If we don't have a product the customer is looking for, say so honestly and suggest contacting WhatsApp support or checking back later.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.slice(-10),
        ],
        max_tokens: 600,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI service temporarily unavailable." }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "I'm sorry, I couldn't process that. Please try again!";

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('AI Chat error:', error);
    return new Response(
      JSON.stringify({ 
        reply: "I'm having trouble connecting right now. Please try again or reach us on WhatsApp at +254725333337 for immediate help! 📱" 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  }
});
