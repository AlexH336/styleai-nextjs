import { tool } from 'ai';
import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { searchProducts } from '@/lib/search/serp';
import { scoreProducts } from '../scoring/score-products';
import { BUDGET_RANGES } from '../scoring/config';

export function createChatTools(userId: string, countryCode?: string) {
    const searchProductsTool = tool({
        description: 'Use this tool when the user is looking for a specific clothing item, wants to browse a category, or has a specific shopping request (e.g., "red leather jacket", "cheap sneakers"). DO NOT use this tool if the user asks for a full multi-item outfit or general fashion advice.',
        inputSchema: z.object({
            query: z.string().describe('The optimized Google Shopping search query (e.g. "red leather jacket")'),
            maxPrice: z.number().optional().describe('Maximum price filter for the search results, extracted from user intent or query (e.g. 100 for "under $100"). Only include if user specified a budget or a price.'),
            gender: z.enum(['mens', 'womens', 'unisex']).optional().describe('Target demographic for the search, extracted from user intent (e.g. "mens", "womens", "unisex"). Only include if user specified a gender or demographic.')
        }),
        execute: async ({ query, maxPrice }) => {
            const supabase = await createClient();
            console.log('🔍 [Tool] searchProducts called with:', { query, maxPrice });

            const { data: userPrefs, error: userPrefsError } = await supabase
                .from('users')
                .select('lifestyle_category, budget_range, preferred_merchants, preference_embeddings, learned_embedding')
                .eq('id', userId)
                .single();
            if (userPrefsError) {
                console.error("Failed to fetch user preferences:", userPrefsError);
                throw new Error("Failed to fetch user preferences");
            }

            const budgetRange = BUDGET_RANGES[userPrefs?.budget_range as keyof typeof BUDGET_RANGES] ?? BUDGET_RANGES.moderate;

            const priceFilters = maxPrice ?
                { price_max: maxPrice.toString() } :
                {
                    price_min: budgetRange.min > 0 ? budgetRange.min.toString() : undefined,
                    price_max: budgetRange.max === Infinity ? undefined : budgetRange.max.toString(),
                };

            const results = await searchProducts({
                query: query,
                userId: userId,
                filters: priceFilters,
                supabaseClient: supabase,
                countryCode: countryCode
            });

            const scoredProducts = await scoreProducts(results.products,
                {
                    lifestyle_category: userPrefs.lifestyle_category || 'everyday',
                    budget_range: userPrefs.budget_range || 'moderate',
                    preferred_merchants: userPrefs.preferred_merchants || [],
                    preference_embeddings: userPrefs.preference_embeddings || undefined,
                    learned_embedding: userPrefs.learned_embedding || undefined
                },
                query
            );
            const topResults = scoredProducts.slice(0, 5); 
            return { success: true, products: topResults, count: topResults.length, query };
        }
    });

    const outfitTool = tool({
        description: 'Use this tool when the user asks for a full outfit, a lookbook, or multiple coordinated items. It runs parallel database searches for different clothing categories to build a complete look.',
        inputSchema: z.object({
            items: z.array(z.object({
                query: z.string().describe('The Google Shopping search query for this specific item (e.g. "black lace crop top")'),
                maxPrice: z.number().optional().describe('Maximum price filter for this specific item, extracted from user intent or query (e.g. 100 for "under $100"). Only include if user specified a budget or a price.'),
                gender: z.enum(['mens', 'womens', 'unisex']).optional().describe('Target demographic for this specific item, extracted from user intent (e.g. "mens", "womens", "unisex"). Only include if user specified a gender or demographic.'),
            })).describe('List of items to search for to build this outfit.')
        }),
        execute: async ({ items }) => {
            const supabase = await createClient();
            console.log('[TOOL] generateOutfit called with items:', items);

            const { data: userPrefs, error: userPrefsError } = await supabase
                .from('users')
                .select('lifestyle_category, budget_range, preferred_merchants, preference_embeddings, learned_embedding')
                .eq('id', userId)
                .single();
            if (userPrefsError) {
                console.error("Failed to fetch user preferences:", userPrefsError);
                throw new Error("Failed to fetch user preferences");
             }

            const budgetRange = BUDGET_RANGES[userPrefs?.budget_range as keyof typeof BUDGET_RANGES] ?? BUDGET_RANGES.moderate;

            const searchPromises = items.map(item => {
                const priceFilters = item.maxPrice ?
                    { price_max: item.maxPrice.toString() } :
                    {
                        price_min: budgetRange.min > 0 ? budgetRange.min.toString() : undefined,
                        price_max: budgetRange.max === Infinity ? undefined : budgetRange.max.toString(),
                    };

                return searchProducts({
                    query: item.query,
                    userId: userId,
                    filters: priceFilters,
                    supabaseClient: supabase,
                    countryCode: countryCode
                });
            });
            const allResults = await Promise.all(searchPromises);
            const scoredResults = await Promise.all(allResults.map((result, index) => scoreProducts(result.products,
                {
                    lifestyle_category: userPrefs.lifestyle_category || 'everyday',
                    budget_range: userPrefs.budget_range || 'moderate',
                    preferred_merchants: userPrefs.preferred_merchants || [],
                    preference_embeddings: userPrefs.preference_embeddings || undefined,
                    learned_embedding: userPrefs.learned_embedding || undefined
                },
                items[index].query
            )));

            const combinedProducts = scoredResults.flatMap(result => {
                if (result.length > 0) {
                    return [result[0]];  
                }
                return [];
            });
            return { 
                success: true, 
                outfitGenerated: true, 
                products: combinedProducts, 
                count: combinedProducts.length, 
                itemsSearched: items
            };
        }
    });

    return {
        searchProducts: searchProductsTool,
        generateOutfit: outfitTool
    };
}