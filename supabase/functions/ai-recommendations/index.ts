import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('AI Recommendations function called');
    
    const { productId, category, userPreferences, limit = 5 } = await req.json();
    
    // Check for authentication (optional - we support both authenticated and anonymous users)
    const authHeader = req.headers.get('authorization');
    let userId: string | null = null;
    let userOrderHistory: any[] = [];
    let userWishlist: string[] = [];

    // Create supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      authHeader ? {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        },
        global: {
          headers: {
            authorization: authHeader
          }
        }
      } : undefined
    );

    // Try to get authenticated user for personalized recommendations
    if (authHeader) {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!userError && user) {
        userId = user.id;
        console.log('Authenticated user found, fetching personalized data...');
        
        // Fetch user's order history
        const { data: orders } = await supabase
          .from('orders')
          .select('items')
          .eq('user_id', userId)
          .limit(10);
        
        userOrderHistory = orders?.flatMap(order => order.items) || [];

        // Fetch user's wishlist
        const { data: wishlist } = await supabase
          .from('wishlist')
          .select('product_id')
          .eq('user_id', userId);
        
        userWishlist = wishlist?.map(w => w.product_id) || [];
      }
    }
    
    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIApiKey) {
      console.log('OPENAI_API_KEY not set, using fallback recommendations');
      // Fallback to random recommendations without AI
      const { data: fallbackProducts } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .neq('id', productId || '')
        .limit(limit);

      return new Response(
        JSON.stringify({ 
          recommendations: fallbackProducts || [],
          strategy: 'fallback-no-ai-key'
        }), 
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    console.log('Fetching product catalog...');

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
    const productRatings: Record<string, { total: number; count: number }> = {};
    if (reviews) {
      reviews.forEach(review => {
        if (!productRatings[review.product_id]) {
          productRatings[review.product_id] = { total: 0, count: 0 };
        }
        productRatings[review.product_id].total += review.rating;
        productRatings[review.product_id].count += 1;
      });
    }

    // Prepare context for AI
    const userContext = {
      isAuthenticated: !!userId,
      orderHistory: userOrderHistory.slice(0, 10),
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
            
            ${userId ? `The user is authenticated. Consider their order history and wishlist.` : `This is an anonymous visitor. Focus on popular items and the current product context.`}
            
            Consider these factors:
            1. Current product they're viewing (if any) - recommend similar or complementary items
            2. Category preferences
            3. Product ratings and popularity
            4. Stock availability
            ${userId ? `5. User's purchase history and patterns
            6. Products in their wishlist
            7. Price range based on purchase history` : ''}
            
            Return ONLY a JSON array of recommended product IDs in order of relevance (most relevant first).
            Limit to ${limit} recommendations. Exclude the current product if provided.
            Format: ["product-id-1", "product-id-2", ...]`
          },
          {
            role: 'user',
            content: `User Context: ${JSON.stringify(userContext, null, 2)}
            
            Available Products: ${JSON.stringify(productCatalog, null, 2)}
            
            Please recommend ${limit} products${productId ? ` (excluding current product ${productId})` : ''}.`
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
        ?.filter(p => p.stock_quantity > 0 && p.id !== productId)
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
      .map((id: string) => recommendedProducts?.find(p => p.id === id))
      .filter(Boolean);

    console.log(`Returning ${sortedRecommendations.length} recommendations`);

    return new Response(
      JSON.stringify({ 
        recommendations: sortedRecommendations,
        strategy: userId ? 'AI-powered personalized' : 'AI-powered general'
      }), 
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in ai-recommendations function:', error);
    
    // Fallback to simple recommendations
    try {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_ANON_KEY')!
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
          error: 'Failed to fetch recommendations',
          recommendations: []
        }), 
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }
  }
});