import { createClient } from "@/utils/supabase/server";
import { generateEmbedding } from "../ai/embedding";
import { generateHash } from "@/lib/utils";
import type { SupabaseClient } from "@supabase/supabase-js";
import { scoreProducts } from "@/lib/scoring/score-products";
import { processUserIntent } from "@/lib/ai/intent-helpers";

export interface SearchParams {
    query: string;
    userId?: string;
    filters?: Record<string, string>;
    supabaseClient?: SupabaseClient; // For testing - inject client to avoid cookies()
}

interface RawProduct {
        product_id: string;
        title: string;
        price: string;
        currency?: string;
        link: string;
        thumbnail: string;
        source: string;
        shipping?: string;
        rating?: number;
        reviews?: number;
    }

    interface CleanProduct {
        product_id: string;
        title: string;
        price: string;
        currency: string;
        link: string;
        image: string;
        merchant: string;
        shipping?: string;
        rating?: number;
        reviews?: number;
    }

export async function searchProducts({ query, userId, filters = {}, supabaseClient }: SearchParams) {
    const supabase = supabaseClient || await createClient();

    const blockedMerchants = [
        "temu",
        "shein",
        "wish",
        "aliexpress",
    ]

    // Only fetch user data if userId is provided
    let userData = null;
    if (userId) {
        const { data, error } = await supabase
            .from('users')
            .select('daily_search_count, last_search_reset, preferred_merchants, budget_range, color_palettes, style_vibes, gender')
            .eq('id', userId)
            .single();

        if (error) {
            console.error("Failed to fetch user data:", error);
            // Continue without user preferences (guest mode)
        } else {
            userData = data;
        }
    }

    if (userId && userData){
        const resetNeeded = Date.now() - new Date(userData.last_search_reset).getTime();
        if (resetNeeded > 30 * 24 * 60 * 60 * 1000) {
            const { error: resetError } = await supabase
            .from('users')
            .update({ daily_search_count: 0, last_search_reset: new Date().toISOString() })
            .eq('id', userId);
            if (resetError) {
                console.error("Failed to reset search count:", resetError);
            }
        }
        if (userData.daily_search_count >= 15) {
            throw new Error("Monthly search limit reached. Please upgrade your plan or wait until the next month.");
        }
    }

    const normalizedKey = `${query.trim().toLowerCase()}-${JSON.stringify(filters)}`;
    const queryHash = generateHash(normalizedKey);

    // check cache first
    const {data: exactHit} = await supabase
    .from('search_cache')
    .select('results')
    .eq('query_hash', queryHash)
    .single();

    if (exactHit) return exactHit.results;

    // check semantic cache 
    const queryVector = await generateEmbedding(`${query} ${JSON.stringify(filters)}`);

    const { data: semanticHits } = await supabase.rpc('match_search_cache', {
        query_embedding: queryVector,
        match_threshold: 0.85,  // Lowered from 0.90 - more lenient matching
        match_count: 1
    });

    if (semanticHits && semanticHits.length > 0) {
        return semanticHits[0].results;
    }

    const queryIntent = await processUserIntent(query);
    // call serpAPI 
    const params = new URLSearchParams({
        engine: `google_shopping`,
        q: query,
        api_key: process.env.SERP_API_KEY!,
        num: '100',
        gl: 'us',
        hl: 'en',
    });

    if ( userId && userData ) {
        const { error: incrementError } = await supabase
        .from('users')
        .update({ daily_search_count: userData.daily_search_count + 1 })
        .eq('id', userId);
        
        if (incrementError) {
            console.error("Failed to increment search count:", incrementError);
        }
    }

    if ( filters.price_max ) {
        params.append('tbs', `mr:1,price:1,ppr_max:${filters.price_max}`);
    }

    const response = await fetch(`https://serpapi.com/search.json?${params.toString()}`);
    const data = await response.json();
    const rawProducts = data.shopping_results || [];
    const cleanData = rawProducts.map((item: RawProduct) => ({
        product_id: item.product_id,
        title: item.title,
        price: item.price,
        currency: item.currency || 'USD',
        link: item.link, 
        image: item.thumbnail,
        merchant: item.source,
        shipping: item.shipping,
        rating: item.rating,
        reviews: item.reviews,
    }));

    const merchantFilter = (data: CleanProduct[], blockList: string[]) => {
        return data.filter((item: CleanProduct) => {
            const merchantName = (item.merchant || '').toLowerCase();
            return !blockList.some(blocked => merchantName.includes(blocked));
        });
    }
    const filteredData = merchantFilter(cleanData, blockedMerchants);
    // score products based on user preferences
    let scoredProducts: CleanProduct[] | Array<CleanProduct & { score: number; scoreBreakdown: { color: number; style: number; budget: number; rating: number; merchant: number; } }> = filteredData;
    let hasPreferences = false;
    
    if (userId && userData){
        // Check if user has completed onboarding
        hasPreferences = !!(
            userData.color_palettes?.length || 
            userData.style_vibes?.length || 
            userData.budget_range
        );
        
        scoredProducts = scoreProducts(filteredData, {
            color_palettes: queryIntent.colorPalettes.length > 0 ? queryIntent.colorPalettes : (userData.color_palettes || []),
            style_vibes: queryIntent.styleVibes || userData.style_vibes || [],
            budget_range: queryIntent.budgetRange || userData.budget_range || 'moderate',
            preferred_merchants: userData.preferred_merchants || [],
        });
    }
    
    const finalResults = userId ? scoredProducts.slice(0, 5) : filteredData.slice(0, 10);
    
    // save results to cache
    if (finalResults.length > 0) {
        supabase
        .from('search_cache')
        .insert({
            query_text: query,
            query_hash: queryHash,
            query_embedding: queryVector,
            results: finalResults, 
        })
        .then(({ error }) => {
            if (error) console.error("Cache write failed:", error);
        });
    }
    
    // Return results with metadata
    return {
        products: finalResults,
        hasPreferences,
        totalResults: filteredData.length
    };
}