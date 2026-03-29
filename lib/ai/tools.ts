import { tool } from 'ai';
import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { searchProducts } from '@/lib/search/serp';
import { scoreProducts } from '../scoring/score-products';

export function createChatTools(userId: string) {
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

            const results = await searchProducts({
                query: query,
                userId: userId,
                filters: maxPrice ? { price_max: maxPrice.toString() } : undefined,
                supabaseClient: supabase
            });

            const { data: userPrefs, error: userPrefsError } = await supabase
                .from('users')
                .select('color_palettes, style_vibes, budget_range, preferred_merchants, preference_embedding, onboarding_status')
                .eq('id', userId)
                .single();
            if (userPrefsError) {
                console.error("Failed to fetch user preferences:", userPrefsError);
                throw new Error("Failed to fetch user preferences");
             }

            const scoredProducts = await scoreProducts(results.products,
                {
                    color_palettes: userPrefs.color_palettes || [],
                    style_vibes: userPrefs.style_vibes || [],
                    budget_range: userPrefs.budget_range || 'moderate',
                    preferred_merchants: userPrefs.preferred_merchants || [],
                    preference_embedding: userPrefs.preference_embedding || undefined,
                    onboarding_status: userPrefs.onboarding_status ? 'completed' : 'not_started'
                 },
                query,
                maxPrice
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

            const searchPromises = items.map(item => searchProducts({
                query: item.query,
                userId: userId,
                filters: item.maxPrice ? { price_max: item.maxPrice.toString() } : undefined,
                supabaseClient: supabase
            }));
            const allResults = await Promise.all(searchPromises);
            const { data: userPrefs, error: userPrefsError } = await supabase
                .from('users')
                .select('color_palettes, style_vibes, budget_range, preferred_merchants, preference_embedding, onboarding_status')
                .eq('id', userId)
                .single();
            if (userPrefsError) {
                console.error("Failed to fetch user preferences:", userPrefsError);
                throw new Error("Failed to fetch user preferences");
             }
            const scoredResults = await Promise.all(allResults.map((result, index) => scoreProducts(result.products,
                {
                    color_palettes: userPrefs.color_palettes || [],
                    style_vibes: userPrefs.style_vibes || [],
                    budget_range: userPrefs.budget_range || 'moderate',
                    preferred_merchants: userPrefs.preferred_merchants || [],
                    preference_embedding: userPrefs.preference_embedding || undefined,
                    onboarding_status: userPrefs.onboarding_status ? 'completed' : 'not_started'
                },
                items[index].query,
                items[index].maxPrice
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