import { createClient } from "@/utils/supabase/server";
import { createBatchEmbeddings, generateEmbedding } from "../ai/embedding";
import { generateHash } from "@/lib/utils";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface SearchParams {
    query: string;
    userId?: string;
    filters?: {
        price_max?: string;
        price_min?: string;
    }
    supabaseClient?: SupabaseClient; // For testing - inject client to avoid cookies() - prob remove later
    countryCode?: string;
}

interface RawProduct {
        product_id: string;
        title: string;
        price: string;
        currency?: string;
        link?: string;
        product_link?: string;  // Some SerpAPI responses use this
        thumbnail: string;
        source: string;
        shipping?: string;
        rating?: number;
        reviews?: number;
        old_price?: string;
        extracted_old_price?: number;
        extracted_price?: number;
        tag?: string;
        extensions?: string[];
        title_embedding?: number[];
    }

interface CleanProduct{
    product_id: string;
    title: string;
    price: string;
    extracted_price?: number;
    currency: string;
    link: string;
    image: string;
    merchant: string;
    shipping?: string;
    rating?: number;
    reviews?: number;
    old_price?: string;
    tag?: string;
    title_embedding?: number[];
}

function extractGender(query: string): string | null {
    const lower = query.toLowerCase();
    if (/\bwomens?\b|\bwomen's\b|\bfemale\b/.test(lower)) return 'womens';
    if (/\bmens?\b|\bmen's\b|\bmale\b/.test(lower)) return 'mens';
    return null;
}

export async function searchProducts({ query, filters = {}, supabaseClient, countryCode }: SearchParams) {
    const supabase = supabaseClient || await createClient();

    // Substring match — short enough strings are safe for all entries here except "wish"
    const blockedMerchants = [
        "temu",
        "shein",
        "aliexpress",
        "dhgate",
        "lightinthebox",
        "rosegal",
        "zaful",
        "romwe",
        "boohoo",
        "fashionnova",
        "missguided",
        "prettylittlething",
        "joom",
        "banggood",
        // Marketplaces that surface high-volume dropshipping listings in clothing searches.
        // Walmart blocks all Walmart results including legitimate branded products — acceptable
        // tradeoff until the scoring engine (WS4) handles quality at the ranking level.
        "ebay",
        "walmart",
    ];
    // Exact match only — "wish" as a substring would incorrectly block WishTrend,
    // a legitimate fashion/beauty retailer on Google Shopping.
    const blockedMerchantsExact = ["wish"];

    const normalizedKey = `${query.trim().toLowerCase()}-${JSON.stringify(filters)}`;
    const queryHash = generateHash(normalizedKey);
    let products: CleanProduct[] = [];
    let productSource: 'exact_cache' | 'semantic_cache' | 'api' | null = null;
    const {data: exactHit} = await supabase
    .from('search_cache')
    .select('id, results')
    .eq('query_hash', queryHash)
    .single();

    let queryVector: number[] | null = null;
    if (exactHit) {
        const cachedResults = exactHit.results as CleanProduct[];
        products = cachedResults;
        productSource = 'exact_cache';
        console.log('[CACHE] Tier 1 exact hit for:', query);
        supabase.rpc('increment_cache_hit_count', { p_cache_id: exactHit.id })
            .then(({ error }) => { if (error) console.error('[CACHE] hit_count increment failed:', error.message); });
    } else if ((!filters.price_max || filters.price_max === '0') && (!filters.price_min || filters.price_min === '0')) {
        queryVector = await generateEmbedding(`Fashion search: ${query}`);
        const { data: rawSemanticHits, error: rpcError } = await supabase.rpc('hybrid_search_rrf', {
            p_query_embedding: queryVector,
            p_query_text: query,
            p_match_threshold: 0.85,
            p_match_count: 3
        });

        if (rpcError) {
            console.error('[ERROR] Semantic cache RPC failed:', rpcError.message);
        }

        // Reject candidates where the current query specifies a gender but the cached
        // entry is neutral or specifies a conflicting gender. This prevents e.g.
        // "womens hoodie" from hitting a gender-neutral "hoodie" cache entry at 94.9%.
        const currentGender = extractGender(query);
        const semanticHits = rawSemanticHits?.filter((hit: { query_text: string }) => {
            const cachedGender = extractGender(hit.query_text);
            if (currentGender && !cachedGender) return false;
            if (currentGender && cachedGender && currentGender !== cachedGender) return false;
            return true;
        }) ?? null;

        if (semanticHits && semanticHits.length > 0) {
            const topHit = semanticHits[0] as { id: string; query_text: string; similarity: number };
            console.log(`[CACHE] Tier 2 semantic candidates: ${semanticHits.length} — top match: "${topHit.query_text}" (${(topHit.similarity * 100).toFixed(1)}%)`);
            supabase.rpc('increment_cache_hit_count', { p_cache_id: topHit.id })
                .then(({ error }) => { if (error) console.error('[CACHE] hit_count increment failed:', error.message); });
        } else if (rawSemanticHits && rawSemanticHits.length > 0) {
            console.log(`[CACHE] Tier 2 candidate rejected by gender filter — proceeding to API`);
        } else {
            console.log('[CACHE] No semantic matches above 85% threshold — proceeding to API');
        }

        products = semanticHits?.[0]?.results as CleanProduct[] ?? [];
        if (products.length > 0) {
            productSource = 'semantic_cache';
            console.log('[CACHE] Tier 2 semantic hit for:', query);
        }
    } else {
        console.log('[INFO] Price filter active — bypassing semantic cache for:', query);
        queryVector = await generateEmbedding(`Fashion search: ${query}`);
    }

    const params = new URLSearchParams({
        engine: `google_shopping`,
        q: query,
        api_key: process.env.SERP_API_KEY!,
        num: '100',
        gl: (countryCode ?? 'us').toLowerCase(),
        hl: 'en',
    });

    if (filters.price_min) params.append('min_price', filters.price_min);
    if (filters.price_max) params.append('max_price', filters.price_max);


    if (products.length === 0) {    
        const response = await fetch(`https://serpapi.com/search.json?${params.toString()}`);
        console.log(`[INFO] SerpAPI response status: ${response.url} for query: "${query}"`);
        const data = await response.json();
        const rawProducts = data.shopping_results || [];
        const cleanData = rawProducts.map((item: RawProduct) => ({
            product_id: item.product_id,
            title: item.title,
            price: item.price,
            extracted_price: item.extracted_price,
            currency: item.currency || 'USD',
            link: item.link || item.product_link || '#',
            image: item.thumbnail,
            merchant: item.source,
            shipping: item.shipping,
            rating: item.rating,
            reviews: item.reviews,
            old_price: item.old_price,
            tag: item.tag,
        }));
        products = cleanData;
        productSource = 'api';
        console.log('[INFO] SerpAPI returned', products.length, 'products for:', query);
    }

    if (products.length === 0) {
        console.warn('[WARN] No products found for query:', query);
        return {
            products: [],
            totalResults: 0,
            source: productSource as 'exact_cache' | 'semantic_cache' | 'api' | null,
        };
    }

    const merchantFilter = (data: CleanProduct[]) => {
        return data.filter((item: CleanProduct) => {
            const merchantName = (item.merchant || '').toLowerCase();
            const blockedBySubstring = blockedMerchants.some(blocked => merchantName.includes(blocked));
            const blockedByExact = blockedMerchantsExact.some(blocked => merchantName === blocked);
            return !blockedBySubstring && !blockedByExact;
        });
    };
    let filteredData = merchantFilter(products);

    if (filters.price_min) {
        const minBudget = parseFloat(filters.price_min);
        filteredData = filteredData.filter(p =>
            p.extracted_price === undefined || p.extracted_price >= minBudget
        );
    }

    if (filters.price_max) {
        const maxBudget = parseFloat(filters.price_max);
        filteredData = filteredData.filter(p =>
            p.extracted_price === undefined || p.extracted_price <= maxBudget
        );

        // Dynamic floor: prevent implausibly cheap products appearing in high-budget searches.
        // Example: maxPrice = 300 → floor = 90 → a $20 product is filtered out.
        // No floor applied when maxPrice ≤ 100 to avoid over-filtering low-budget searches.
        const minFloor = maxBudget > 100 ? maxBudget * 0.3 : 0;
        if (minFloor > 0) {
            filteredData = filteredData.filter(p =>
                p.extracted_price === undefined || p.extracted_price >= minFloor
            );
        }

        // Remove products with no parseable price when a price ceiling is active —
        // an unpriceable product is unreliable to recommend in a price-constrained search.
        filteredData = filteredData.filter(p => p.extracted_price !== undefined);
    }

    console.log(`[INFO] After merchant filter: ${filteredData.length} products remaining`);

    if (productSource === 'api' && filteredData.length > 0) {
        console.log(`[INFO] Generating embeddings for ${filteredData.length} products...`);
        const titles = filteredData.map(product => product.title);
        const embeddings = await createBatchEmbeddings(titles);
        filteredData = filteredData.map((product, index) => ({
            ...product,
            title_embedding: embeddings[index]
        }));
        console.log(`[SUCCESS] Generated ${embeddings.length} embeddings`);
    }

    const finalResults = filteredData.slice(0, 10);

    // save results to cache
    if (finalResults.length > 0 && productSource === 'api') {
        console.log(`[INFO] Writing ${filteredData.length} products to cache for: "${query}"`);
        supabase
        .from('search_cache')
        .insert({
            query_text: query,
            query_hash: queryHash,
            query_embedding: queryVector!,
            results: filteredData,
        })
        .then(({ error }) => {
            if (error) console.error('[ERROR] Cache write failed:', error.message);
            else console.log(`[SUCCESS] Cached ${filteredData.length} products for: "${query}"`);
        });
    } else if (finalResults.length > 0) {
        console.log(`[INFO] Skipping cache write — source: ${productSource}`);
    }
    
    // Return results with metadata
    return {
        products: finalResults,
        totalResults: filteredData.length,
        source: productSource as 'exact_cache' | 'semantic_cache' | 'api' | null,
    };
}
