import { tool } from 'ai';
import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { searchProducts } from '@/lib/search/serp';
import type { ProcessedIntent } from '@/lib/ai/intent-helpers';

export function createChatTools(extractedIntent: ProcessedIntent) {
    const capturedMaxPrice = extractedIntent.maxPrice;

    const searchProductsTool = tool({
        description: 'Use this tool when the user is looking for a specific clothing item, wants to browse a category, or has a specific shopping request (e.g., "red leather jacket", "cheap sneakers"). DO NOT use this tool if the user asks for a full multi-item outfit or general fashion advice.',
        inputSchema: z.object({
            query: z.string().describe('The optimized Google Shopping search query (e.g. "red leather jacket")'),
        }),
        execute: async ({ query }) => {
            const supabase = await createClient();
            const { data: { user }, error: authError } = await supabase.auth.getUser();
            
            if (!user || authError) throw new Error("User not authenticated");

            console.log('🔍 [Tool] searchProducts called with:', { query, maxPrice: capturedMaxPrice ?? 'none (from intent)' });

            const results = await searchProducts({
                query: query,
                userId: user.id,
                filters: capturedMaxPrice ? { price_max: capturedMaxPrice.toString() } : undefined,
                supabaseClient: supabase
            });
            
            const products = 'products' in results ? results.products || [] : [];
            return { success: true, products, count: products.length, query };
        }
    });

    const outfitTool = tool({
        description: 'Use this tool when the user asks for a full outfit, a lookbook, or multiple coordinated items. It runs parallel database searches for different clothing categories to build a complete look.',
        inputSchema: z.object({
            items: z.array(z.object({
                query: z.string().describe('The Google Shopping search query for this specific item (e.g. "black lace crop top")'),
            })).describe('List of items to search for to build this outfit.')
        }),
        execute: async ({ items }) => {
            const supabase = await createClient();
            const { data: { user }, error: authError } = await supabase.auth.getUser();
            if (!user || authError) throw new Error("User not authenticated");

            const searchPromises = items.map(item => searchProducts({
                query: item.query,
                userId: user.id,
                filters: capturedMaxPrice ? { price_max: capturedMaxPrice.toString() } : undefined,
                supabaseClient: supabase
            }));

            const allResults = await Promise.all(searchPromises);
            const combinedProducts = allResults.flatMap(result => {
                if ('products' in result && result.products.length > 0) {
                    return [result.products[0]];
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