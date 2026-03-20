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

    const { productName, category, brand, attributes } = await req.json();
    if (!productName || productName.trim().length < 2) {
      return new Response(JSON.stringify({ error: 'Product name is required (min 2 chars)' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) throw new Error('LOVABLE_API_KEY not configured');

    const name = productName.trim();
    const catInfo = category ? ` in category "${category}"` : '';
    const brandInfo = brand ? ` by ${brand}` : '';
    const attrInfo = attributes ? ` with attributes: ${JSON.stringify(attributes)}` : '';

    const systemPrompt = `You are a world-class e-commerce product copywriter for ZANIA (zania.co.ke), Kenya's premier online marketplace.

Your writing style:
- Professional yet conversational, like Amazon's best product listings
- Highlight real benefits, not just specs
- Use sensory and emotional language where appropriate
- Include Kenya-specific value props (dual-SIM, long battery for power outages, M-Pesa compatibility, etc.)
- Each product MUST have a UNIQUE description — never reuse generic templates
- Tailor content precisely to the product type:
  * Phones: emphasize camera quality, battery endurance, display, performance, gaming capability
  * TVs: emphasize screen size, resolution, smart features, viewing angles, sound
  * Laptops: emphasize productivity, portability, battery, display, keyboard
  * Appliances: emphasize energy efficiency, capacity, durability, convenience
  * Fashion: emphasize material, fit, style, occasions
  * Audio: emphasize sound quality, battery life, comfort, connectivity

All prices MUST be in KES and reflect current Kenyan market rates (2024-2025).
Generate specs that are technically accurate for the specific model.`;

    const userPrompt = `Generate a complete, UNIQUE product listing for: "${name}"${brandInfo}${catInfo}${attrInfo}

Requirements:
1. Description must be 3-5 sentences, highlighting the TOP selling points specific to THIS exact product model
2. Features must be 6-8 bullet points, each specific and measurable (not generic like "high quality")
3. Specs must include ALL relevant technical specifications for this product type
4. Tags must include the brand, product type, and key differentiating features
5. Price must reflect actual Kenyan retail pricing for this exact product

IMPORTANT: Make the description sound like it was written by a product expert who has personally used the item. Include at least one Kenya-specific benefit.`;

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
          { role: 'user', content: userPrompt },
        ],
        tools: [{
          type: 'function',
          function: {
            name: 'generate_product_data',
            description: 'Generate complete, unique product listing data for a Kenyan marketplace.',
            parameters: {
              type: 'object',
              properties: {
                description: {
                  type: 'string',
                  description: 'Unique, compelling 3-5 sentence product description with specific selling points and at least one Kenya-relevant benefit'
                },
                suggested_price: {
                  type: 'number',
                  description: 'Accurate retail price in KES based on current Kenyan market rates'
                },
                suggested_old_price: {
                  type: 'number',
                  description: 'Original/RRP price in KES (10-25% higher than suggested_price)'
                },
                suggested_cost: {
                  type: 'number',
                  description: 'Wholesale cost price in KES (60-75% of retail)'
                },
                features: {
                  type: 'array',
                  items: { type: 'string' },
                  description: '6-8 specific, measurable product features as bullet points. Each must reference actual specs or capabilities.'
                },
                specs: {
                  type: 'object',
                  description: 'Complete technical specifications with all relevant fields for this product type. Keys should be human-readable (e.g., "Display", "Processor", "RAM", "Storage", "Battery", "Camera", "OS", "Connectivity", "Resolution", "Screen Size", "Weight")',
                  additionalProperties: { type: 'string' }
                },
                tags: {
                  type: 'array',
                  items: { type: 'string' },
                  description: '5-8 SEO search tags including brand, product type, and key specs (lowercase)'
                },
                brand: {
                  type: 'string',
                  description: 'Product brand name'
                },
                warranty: {
                  type: 'string',
                  description: 'Warranty period (e.g., "1 Year Manufacturer Warranty")'
                },
                weight: {
                  type: 'number',
                  description: 'Product weight in kg'
                },
                dimensions: {
                  type: 'string',
                  description: 'Product dimensions'
                }
              },
              required: ['description', 'suggested_price', 'features', 'specs', 'tags', 'brand'],
              additionalProperties: false,
            }
          }
        }],
        tool_choice: { type: 'function', function: { name: 'generate_product_data' } },
        temperature: 0.7,
        max_tokens: 2500,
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
        return new Response(JSON.stringify({ error: 'AI credits exhausted. Please add funds.' }), {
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
