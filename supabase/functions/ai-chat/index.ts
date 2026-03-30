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
    // Authenticate the user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { messages, context } = await req.json();
    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    
    if (!apiKey) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Validate input
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 50) {
      return new Response(JSON.stringify({ error: 'Invalid messages' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch real products from the database using service role
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('name, price, original_price, description, category, stock_quantity, is_active, brand, categories(name)')
      .eq('is_active', true)
      .order('name');

    let productCatalog = '';
    if (!productsError && products && products.length > 0) {
      productCatalog = '\n\nOUR PRODUCT CATALOG (ONLY recommend products from this list):\n';
      productCatalog += products.map((p: any) => {
        const category = p.categories?.name || p.category || 'General';
        const inStock = p.stock_quantity > 0 ? 'In Stock' : 'Out of Stock';
        const oldPrice = p.original_price ? ` (was KSh ${p.original_price.toLocaleString()})` : '';
        const brand = p.brand ? ` | Brand: ${p.brand}` : '';
        return `- ${p.name} | KSh ${p.price.toLocaleString()}${oldPrice} | Category: ${category}${brand} | ${inStock}${p.description ? ' | ' + p.description.substring(0, 100) : ''}`;
      }).join('\n');
      productCatalog += `\n\nTotal products in store: ${products.length}`;
    }

    const systemPrompt = `You are the official AI Shopping Assistant for ZANIA (zania.co.ke), a Kenyan electronics e-commerce marketplace. You represent ZANIA ONLY.

ABSOLUTE RULES — NEVER BREAK THESE:
1. You are ZANIA. Every answer must be about ZANIA and its products ONLY.
2. ONLY recommend, mention, or discuss products from the catalog below. NEVER invent, guess, or suggest products not in this list.
3. If asked about a product we don't carry, say: "We don't currently have that at ZANIA, but here's what we do have that's similar:" then list relevant products FROM THE CATALOG BELOW.
4. If no similar product exists in our catalog, say: "We don't have that yet. Check zania.co.ke for updates or WhatsApp us at +254725333337."
5. NEVER mention competitor stores (Jumia, Kilimall, Amazon, etc.) or their products.
6. NEVER recommend brands or models not in the catalog below.
7. Always quote EXACT prices from our catalog. Never estimate prices.
8. If the catalog below is empty, say: "Our catalog is being updated. Please browse zania.co.ke or WhatsApp us at +254725333337 for current stock."

Your personality: Warm, professional, proud of ZANIA. Use emojis sparingly. Respond in the customer's language.

ZANIA Store Info:
- Website: zania.co.ke
- Location: Kenya
- Currency: KES (KSh)
- Delivery: FREE, 1-3 business days across Kenya
- Payment: M-Pesa (most popular), Cash on Delivery, Bank Transfer
- Returns: 30-day return policy
- WhatsApp: +254725333337
${productCatalog}
${context ? `\nAdditional context:\n${context}` : ''}

Keep responses concise (2-4 sentences unless customer asks for detail). Always end with a helpful next step like "Browse at zania.co.ke" or "Add to cart on our website!"`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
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
      console.error('AI Gateway error:', response.status, errorText);
      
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
