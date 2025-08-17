import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://adecb1b3-335c-4159-a75c-4034a9639d5e.lovableproject.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('AI Recommendations function called');
    
    // Verify authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authorization required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Create client with user token for RLS
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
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

    // Get authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid authentication' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const { productId, category, userPreferences, limit = 5 } = await req.json();
    const userId = user.id; // Use authenticated user ID
    
    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIApiKey) {
      throw new Error('OPENAI_API_KEY is not set');
    }

    console.log('Fetching user data and product catalog...');

    // Fetch user's order history and preferences using RLS-protected client
    let userOrderHistory = [];
    let userWishlist = [];
    
    const { data: orders } = await supabase
      .from('orders')
      .select('items')
      .eq('user_id', userId)
      .limit(10);
    
    userOrderHistory = orders?.flatMap(order => order.items) || [];

    const { data: wishlist } = await supabase
      .from('wishlist')
      .select('product_id')
      .eq('user_id', userId);
    
    userWishlist = wishlist?.map(w => w.product_id) || [];

    // Fetch all active products (public read access)
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .limit(100);

    if (productsError) {
      console.error('Error fetching products:', productsError);
      throw productsError;
    }

    console.log(`Found ${products?.length || 0} active products`);

    // Fetch product reviews for ratings (public read access)
    const { data: reviews } = await supabase
      .from('reviews')
      .select('product_id, rating');

    // Calculate average ratings
    const productRatings = {};
    if (reviews) {
      reviews.forEach(review => {
        if (!productRatings[review.product_id]) {
          productRatings[review.product_id] = { total: 0, count: 0 };
        }
        productRatings[review.product_id].total += review.rating;
        productRatings[review.product_id].count += 1;
      });
    }

    // Prepare context for AI (without sensitive user data)
    const userContext = {
      orderHistory: userOrderHistory.slice(0, 10), // Last 10 purchased items
      wishlist: userWishlist,
      preferences: userPreferences || {},
      currentProduct: productId,
      categoryInterest: category
    };

    const productCatalog = products?.map(product => ({
      id: product.id,
      name: product.name,
      category: product.category_id,
      price: product.price,
      description: product.description,
      averageRating: productRatings[product.id] 
        ? (productRatings[product.id].total / productRatings[product.id].count).toFixed(1)
        : null,
      inStock: product.stock_quantity > 0
    })) || [];

    console.log('Calling OpenAI for recommendations...');

    // Call OpenAI for intelligent recommendations
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an AI product recommendation system for Digital Den, a Kenyan electronics store. 
            Analyze user behavior and preferences to recommend the most relevant products.
            
            Consider these factors:
            1. User's purchase history and patterns
            2. Current product they're viewing (if any)
            3. Products in their wishlist
            4. Category preferences
            5. Price range based on purchase history
            6. Product ratings and popularity
            7. Stock availability
            
            Return ONLY a JSON array of recommended product IDs in order of relevance (most relevant first).
            Limit to ${limit} recommendations.
            Format: ["product-id-1", "product-id-2", ...]`
          },
          {
            role: 'user',
            content: `User Context: ${JSON.stringify(userContext, null, 2)}
            
            Available Products: ${JSON.stringify(productCatalog, null, 2)}
            
            Please recommend ${limit} products for this user.`
          }
        ],
        temperature: 0.3,
        max_tokens: 500
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    console.log('OpenAI response received');
    
    let recommendedProductIds;
    try {
      recommendedProductIds = JSON.parse(aiResponse.choices[0].message.content);
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      // Fallback to random recommendations
      recommendedProductIds = products
        ?.filter(p => p.stock_quantity > 0)
        ?.sort(() => Math.random() - 0.5)
        ?.slice(0, limit)
        ?.map(p => p.id) || [];
    }

    console.log('Recommended product IDs:', recommendedProductIds);

    // Fetch full product details for recommendations
    const { data: recommendedProducts, error: recError } = await supabase
      .from('products')
      .select('*')
      .in('id', recommendedProductIds)
      .eq('is_active', true);

    if (recError) {
      console.error('Error fetching recommended products:', recError);
      throw recError;
    }

    // Sort products according to AI recommendation order
    const sortedRecommendations = recommendedProductIds
      .map(id => recommendedProducts?.find(p => p.id === id))
      .filter(Boolean);

    console.log(`Returning ${sortedRecommendations.length} recommendations`);

    return new Response(
      JSON.stringify({ 
        recommendations: sortedRecommendations,
        strategy: 'AI-powered collaborative filtering with product catalog matching'
      }), 
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in ai-recommendations function:', error);
    
    // Fallback to simple recommendations (still requires auth)
    try {
      const authHeader = req.headers.get('authorization');
      if (!authHeader) {
        throw new Error('No auth for fallback');
      }

      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_ANON_KEY')!,
        {
          global: {
            headers: { authorization: authHeader }
          }
        }
      );
      
      const { data: fallbackProducts } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .limit(5);

      return new Response(
        JSON.stringify({ 
          recommendations: fallbackProducts || [],
          strategy: 'fallback'
        }), 
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    } catch (fallbackError) {
      return new Response(
        JSON.stringify({ 
          error: 'Authentication required',
          recommendations: []
        }), 
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        }
      );
    }
  }
});