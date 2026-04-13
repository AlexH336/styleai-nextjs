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

export async function searchProducts({ query, filters = {}, supabaseClient, countryCode }: SearchParams) {
    const supabase = supabaseClient || await createClient();

    const blockedMerchants = [
        "temu",
        "shein",
        "wish",
        "aliexpress",
    ]

    const normalizedKey = `${query.trim().toLowerCase()}-${JSON.stringify(filters)}`;
    const queryHash = generateHash(normalizedKey);
    let products: CleanProduct[] = [];
    let productSource: 'exact_cache' | 'semantic_cache' | 'api' | null = null;
    const {data: exactHit} = await supabase
    .from('search_cache')
    .select('results')
    .eq('query_hash', queryHash)
    .single();

    let queryVector: number[] | null = null;
    if (exactHit) {
        const cachedResults = exactHit.results as CleanProduct[];
        products = cachedResults;
        productSource = 'exact_cache';
        console.log('✅ Exact cache hit for:', query);
        console.log('🔗 Cached product sample link:', products[0]?.link);
    } else if (!filters.price_max && !filters.price_min) {
        queryVector = await generateEmbedding(`Fashion search: ${query}`);
        const { data: semanticHits, error: rpcError } = await supabase.rpc('hybrid_search_rrf', {
            p_query_embedding: queryVector,
            p_query_text: query,
            p_match_threshold: 0.70,
            p_match_count: 3
        });
        
        console.log('🔍 RPC Response:', { 
            hasData: !!semanticHits, 
            dataLength: semanticHits?.length || 0,
            error: rpcError,
            sampleHit: semanticHits?.[0] ? { query: semanticHits[0].query_text, similarity: semanticHits[0].similarity } : null
        });
        
        if (semanticHits && semanticHits.length > 0) {
            console.log('🔍 Semantic matches found:', semanticHits.map((hit: {query_text: string; similarity: number}) => ({
                query: hit.query_text,
                similarity: (hit.similarity * 100).toFixed(1) + '%'
            })));
        } else {
            console.log('❌ No semantic matches above 70% threshold');
        }
        
        products = semanticHits?.[0]?.results as CleanProduct[] ?? [];
        if (products.length > 0) {
            productSource = 'semantic_cache';
            console.log('✅ Using semantic cache for:', query);
            console.log('🔗 Semantic cached product sample link:', products[0]?.link);
        }
    } else {
        console.log('Strict price filter detected. Bypassing semantic cache.');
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
        const data = await response.json();
        const rawProducts = data.shopping_results || [];
        console.log('📦 Sample SerpAPI product:', JSON.stringify(rawProducts[0], null, 2));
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
        console.log('🔗 Sample cleaned product link:', cleanData[0]?.link);
        products = cleanData;
        productSource = 'api';
        console.log('📡 Fetched from SerpAPI:', products.length, 'products');
    }

    if (products.length === 0) {
        console.warn('⚠️ No products found for query:', query);
        return {
            products: [],
            hasPreferences: false,
            totalResults: 0
        };
    }

    const merchantFilter = (data: CleanProduct[], blockList: string[]) => {
    return data.filter((item: CleanProduct) => {
        const merchantName = (item.merchant || '').toLowerCase();
        return !blockList.some(blocked => merchantName.includes(blocked));
        });
    }
    let filteredData = merchantFilter(products, blockedMerchants);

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
}

    console.log('🔗 After merchant filter, sample link:', filteredData[0]?.link);

    if (productSource === 'api' && filteredData.length > 0) {
        console.log(`Generating batch embeddings for ${filteredData.length} filtered products...`);
        const titles = filteredData.map(product => product.title);
        const embeddings = await createBatchEmbeddings(titles);
        filteredData = filteredData.map((product, index) => ({
            ...product,
            title_embedding: embeddings[index]
        }));
        console.log(`[SUCCESS] Generated ${embeddings.length} embeddings in batch`);
    }
    
    const finalResults = filteredData.slice(0, 10);
    console.log('🔗 Final results, sample link:', finalResults[0]?.link);

    // save results to cache
    if (finalResults.length > 0 && productSource === 'api') {
        console.log('💾 Caching', filteredData.length, 'raw products');
        supabase
        .from('search_cache')
        .insert({
            query_text: query,
            query_hash: queryHash,
            query_embedding: queryVector!,
            results: filteredData, 
        })
        .then(({ error }) => {
            if (error) console.error("Cache write failed:", error);
        });
    } else if (finalResults.length > 0) {
        console.log('⏭️ Skipping cache write, source:', productSource);
    }
    
    // Return results with metadata
    return {
        products: finalResults,
        totalResults: filteredData.length
        };
}
