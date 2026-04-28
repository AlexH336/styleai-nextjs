import { tool } from 'ai';
import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { searchProducts } from '@/lib/search/serp';
import { scoreProducts } from '../scoring/score-products';
import { extractGarmentDescription, GarmentDescription } from './vision';

/**
 * Removes heavy internal fields (title_embedding, scoreBreakdown) from a product object
 * before it enters the model context. Do NOT apply to the execute return value — those
 * fields must survive for DB writes and client-side interaction logging.
 */
export function stripInternalFields(product: Record<string, unknown>): Record<string, unknown> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { title_embedding, scoreBreakdown, ...rest } = product;
    return rest;
}

export function createChatTools(userId: string, countryCode?: string) {
    // Full product objects stored here for onFinish DB write path.
    // execute() returns lean objects to the model; onFinish calls
    // getStoredProducts() to retrieve full objects for DB storage.
    interface StoredEntry {
        query?: string;
        itemsSearched?: Array<{ query: string; maxPrice?: number; gender?: string }>;
        products: Record<string, unknown>[];
        serpCallCount: number;
    }
    function formatVisualDescription(description: GarmentDescription): string | null {
        if (description.garment_type === 'unknown') return null;
        const { garment_type, colours, style_category, key_attributes } = description;
        const colourText = colours.length > 0 ? ` in ${colours.join(' and ')}` : '';
        const styleText = style_category ? `, styled as ${style_category}` : '';
        const attributesText = key_attributes.length > 0 ? `, featuring ${key_attributes.join(', ')}` : '';
        return `${garment_type}${colourText}${styleText}${attributesText}`;
    }
    const productStore: StoredEntry[] = [];

    const searchProductsTool = tool({
        description: 'Use this tool when the user is looking for a specific clothing item, wants to browse a category, or has a specific shopping request (e.g., "red leather jacket", "cheap sneakers"). DO NOT use this tool if the user asks for a full multi-item outfit or general fashion advice.',
        inputSchema: z.object({
            query: z.string().describe('The optimized Google Shopping search query (e.g. "red leather jacket")'),
            maxPrice: z.number().optional().describe(
                'Maximum price ceiling. Set when the user explicitly states an upper limit OR when their message implies they want cheaper results (e.g. "budget", "cheap", "affordable").\n\n' +
                'FORBIDDEN — do NOT set maxPrice when the signal implies the user wants expensive items:\n' +
                '- Brand names: "YSL", "Gucci", "Prada" → omit maxPrice (brand implies high price, a ceiling kills results)\n' +
                '- Luxury/premium vibes: "luxury", "premium", "high-end", "designer" → omit maxPrice entirely\n\n' +
                'If in doubt, omit. A missing maxPrice never hurts; a wrong ceiling removes the best results.'
            ),
            gender: z.enum(['mens', 'womens', 'unisex']).optional().describe('Target demographic for the search, extracted from user intent (e.g. "mens", "womens", "unisex"). Only include if user specified a gender or demographic.')
        }),
        execute: async ({ query, maxPrice }) => {
            const supabase = await createClient();
            console.log('[TOOL] searchProducts called with:', { query, maxPrice });

            const { data: userPrefs, error: userPrefsError } = await supabase
                .from('users')
                .select('lifestyle_category, budget_range, preferred_merchants, preference_embeddings, learned_embedding')
                .eq('id', userId)
                .single();
            if (userPrefsError) {
                console.error("[TOOL] Failed to fetch user preferences:", userPrefsError);
                throw new Error("Failed to fetch user preferences");
            }

            const priceFilters = maxPrice && maxPrice > 0
                ? { price_max: maxPrice.toString() }
                : {};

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
                    budget_range: userPrefs.budget_range || undefined,
                    preferred_merchants: userPrefs.preferred_merchants || [],
                    preference_embeddings: userPrefs.preference_embeddings || undefined,
                    learned_embedding: userPrefs.learned_embedding || undefined
                },
                query
            );
            const topFive = scoredProducts.slice(0, 5);
            console.log('[VISION] Analysing', topFive.length, 'product images...');
            const visionResults = await Promise.all(
                topFive.map(p => extractGarmentDescription({ url: p.image as string }))
            );
            console.log('[VISION] Analysis complete:');
            visionResults.forEach((v, i) => {
                const desc = formatVisualDescription(v) ?? 'unknown (fallback)';
                console.log(`  [${i + 1}] "${topFive[i].title}" → ${desc}`);
            });
            productStore.push({ query, products: topFive as unknown as Record<string, unknown>[], serpCallCount: results.source === 'api' ? 1 : 0 });
            const clientProducts = topFive.map((p, index) => {
                const visual_description = formatVisualDescription(visionResults[index]);
                return {
                    rank: index + 1,
                    ...stripInternalFields(p as unknown as Record<string, unknown>),
                    ...(visual_description !== null ? { visual_description } : {}),
                };
            });
            console.log('[VISION] Enrichment complete → handing off to main model');
            console.log('[PIPELINE] Client products to AI:', clientProducts.length);
            return { success: true, products: clientProducts, count: clientProducts.length, query };
        }
    });

    const outfitTool = tool({
        description: 'Use this tool when the user asks for a full outfit, a lookbook, or multiple coordinated items. It runs parallel database searches for different clothing categories to build a complete look.',
        inputSchema: z.object({
            items: z.array(z.object({
                query: z.string().describe('The Google Shopping search query for this specific item (e.g. "black lace crop top")'),
                maxPrice: z.number().optional().describe(
                    'Maximum price ceiling for this item. Set when the user explicitly states an upper limit OR when their message implies they want cheaper results (e.g. "budget", "cheap", "affordable").\n\n' +
                    'FORBIDDEN — do NOT set maxPrice when the signal implies the user wants expensive items:\n' +
                    '- Brand names: "YSL", "Gucci", "Prada" → omit maxPrice (brand implies high price, a ceiling kills results)\n' +
                    '- Luxury/premium vibes: "luxury", "premium", "high-end", "designer" → omit maxPrice entirely\n\n' +
                    'If in doubt, omit. A missing maxPrice never hurts; a wrong ceiling removes the best results.'
                ),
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

            const searchPromises = items.map(item => {
                const priceFilters = item.maxPrice && item.maxPrice > 0
                    ? { price_max: item.maxPrice.toString() }
                    : {};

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

            // Store full objects — onFinish reads these for DB write
            const serpCallCount = allResults.filter(r => r.source === 'api').length;
            productStore.push({ itemsSearched: items, products: combinedProducts as unknown as Record<string, unknown>[], serpCallCount });

            console.log('[VISION] Analysing', combinedProducts.length, 'outfit item images...');
            const outfitVisionResults = await Promise.all(
                combinedProducts.map(p => extractGarmentDescription({ url: (p as unknown as Record<string, unknown>).image as string }))
            );
            console.log('[VISION] Analysis complete:');
            outfitVisionResults.forEach((v, i) => {
                const desc = formatVisualDescription(v) ?? 'unknown (fallback)';
                const title = (combinedProducts[i] as unknown as Record<string, unknown>).title as string;
                console.log(`  [${i + 1}] "${title}" → ${desc}`);
            });
            console.log('[VISION] Enrichment complete → handing off to main model');

            // Lean objects for model — rank reflects category order (top → bottom → shoes → accessories)
            const clientProducts = combinedProducts.map((p, index) => {
                const visual_description = formatVisualDescription(outfitVisionResults[index]);
                return {
                    rank: index + 1,
                    ...stripInternalFields(p as unknown as Record<string, unknown>),
                    ...(visual_description !== null ? { visual_description } : {}),
                };
            });
            return {
                success: true,
                outfitGenerated: true,
                products: clientProducts,
                count: clientProducts.length,
                itemsSearched: items
            };
        }
    });

    return {
        searchProducts: searchProductsTool,
        generateOutfit: outfitTool,
        getStoredProducts: () => productStore,
    };
}