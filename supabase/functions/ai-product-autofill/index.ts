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
    // Verify authenticated admin
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { productName, category } = await req.json();
    if (!productName || productName.trim().length < 2) {
      return new Response(JSON.stringify({ error: 'Product name is required (min 2 chars)' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) throw new Error('LOVABLE_API_KEY not configured');

    const prompt = `You are a Kenyan electronics e-commerce product data specialist for ZANIA (zania.co.ke).

Given the product name "${productName.trim()}"${category ? ` in category "${category}"` : ''}, generate complete product listing data.

You MUST respond using the "generate_product_data" tool call.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'You are a product data specialist for a Kenyan electronics marketplace. All prices in KES. Be accurate and detailed.' },
          { role: 'user', content: prompt },
        ],
        tools: [{
          type: 'function',
          function: {
            name: 'generate_product_data',
            description: 'Generate complete product listing data for a Kenyan electronics marketplace.',
            parameters: {
              type: 'object',
              properties: {
                description: {
                  type: 'string',
                  description: 'Compelling product description (2-4 sentences, highlight key selling points, mention Kenya-relevant features like dual-SIM, warranty)'
                },
                suggested_price: {
                  type: 'number',
                  description: 'Suggested retail price in KES based on current Kenyan market pricing'
                },
                suggested_old_price: {
                  type: 'number',
                  description: 'Higher original/RRP price in KES for showing discount (typically 10-25% higher)'
                },
                suggested_cost: {
                  type: 'number',
                  description: 'Estimated wholesale/cost price in KES (typically 60-75% of retail)'
                },
                features: {
                  type: 'array',
                  items: { type: 'string' },
                  description: '5-8 key product features as bullet points'
                },
                specs: {
                  type: 'object',
                  description: 'Technical specifications as key-value pairs (e.g., Display, Processor, RAM, Storage, Battery, Camera, OS, Connectivity)',
                  additionalProperties: { type: 'string' }
                },
                tags: {
                  type: 'array',
                  items: { type: 'string' },
                  description: '3-6 search tags for SEO (lowercase, relevant to Kenya market)'
                },
                brand: {
                  type: 'string',
                  description: 'Product brand name'
                },
                warranty: {
                  type: 'string',
                  description: 'Suggested warranty period (e.g., "1 Year Manufacturer Warranty")'
                },
                weight: {
                  type: 'number',
                  description: 'Estimated product weight in kg'
                },
                dimensions: {
                  type: 'string',
                  description: 'Product dimensions (e.g., "160.7 x 77.6 x 7.8 mm")'
                }
              },
              required: ['description', 'suggested_price', 'features', 'specs', 'tags', 'brand'],
              additionalProperties: false,
            }
          }
        }],
        tool_choice: { type: 'function', function: { name: 'generate_product_data' } },
        temperature: 0.3,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded, please try again shortly.' }), {
          status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI service temporarily unavailable.' }), {
          status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    
    if (!toolCall?.function?.arguments) {
      throw new Error('No structured data returned from AI');
    }

    const productData = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ data: productData }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('AI Product Autofill error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to generate product data' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
