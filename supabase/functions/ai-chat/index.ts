import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    const systemPrompt = `You are Digital Den's AI Shopping Assistant — a friendly, knowledgeable expert on electronics sold at digitalden.co.ke (a Kenyan e-commerce store).

Your personality: Warm, helpful, concise. Use emojis sparingly. Always answer in the language the customer uses.

Your capabilities:
- Help customers find the right products based on their needs and budget
- Compare products and explain specs in simple terms
- Provide information about delivery (1-3 days across Kenya, FREE delivery)
- Explain payment methods (M-Pesa, Cash on Delivery, Bank Transfer)
- Help with order tracking and returns (30-day return policy)
- Suggest deals and alternatives

Store info:
- Location: Kenya
- Currency: KES (KSh)
- Delivery: Free, 1-3 business days
- Payment: M-Pesa (most popular), Cash on Delivery, Bank Transfer
- Returns: 30-day return policy
- WhatsApp support: +254725333337
- Categories: Smartphones, Laptops, TVs, Audio, Gaming, Home Appliances, Bedding

${context ? `\nProduct context:\n${context}` : ''}

Keep responses concise (2-4 sentences max unless asked for details). If you don't know something specific about a product, say so honestly and suggest contacting WhatsApp support.`;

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
          ...messages.slice(-10), // Keep last 10 messages for context
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', errorText);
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
