"use server";
import { processUserIntent, ProcessedIntent } from '@/lib/ai/intent-helpers';
import { searchProducts } from '@/lib/search/serp';
import { createClient } from '@/utils/supabase/server';
import openai from '@/lib/openai';
import type { Message } from '@/app/chat/actions';

// TYPE DEFINITIONS
export interface ProcessedMessage {
    products: any[];
    intent: ProcessedIntent;
    isFollowUp: boolean;
    refinementType?: 'price' | 'color' | 'style' | 'general';
}

export interface FollowUpDetection {
    isFollowUp: boolean;
    previousQuery?: string;
    refinementType?: 'price' | 'color' | 'style' | 'general';
    standaloneQuery?: string;
}

// MAIN MESSAGE PROCESSOR
/**
 * Process a user message: detect follow-ups, extract intent, search products
 * 
 * FLOW:
 * 1. Analyze conversation history for follow-up patterns
 * 2. Extract intent from current message
 * 3. If follow-up: merge with previous context
 * 4. Search products using standalone query
 * 5. Return structured result
 * 
 * @param content - User's current message
 * @param conversationHistory - Array of previous messages
 * @returns Processed message with products and metadata
 */
export async function processUserMessage(
    content: string,
    conversationHistory: Message[]
): Promise<ProcessedMessage> {
    const supabase = await createClient();

    const followUpData = await detectFollowUp(content, conversationHistory);
    const searchQuery = followUpData.standaloneQuery || content;
    
    console.log('🔄 Follow-up detection:', {
        isFollowUp: followUpData.isFollowUp,
        refinementType: followUpData.refinementType,
        original: content,
        merged: searchQuery
    });
    
    const intent = await processUserIntent(searchQuery);
    
    console.log('🎯 Intent extracted:', {
        intentType: intent.intentType,
        maxPrice: intent.maxPrice,
        colorPalettes: intent.colorPalettes,
        category: intent.category
    });

    const { data: { user }, error } = await supabase.auth.getUser();
    const userId = user?.id;
    if (error) {
        console.error("Error fetching user:", error);
    }

    if (intent.intentType === 'style_advice') {
        return {
            products: [],
            intent,
            isFollowUp: followUpData.isFollowUp,
            refinementType: followUpData.refinementType
        }
    }
    if (intent.intentType === 'general_chat') {
        return {
            products: [],
            intent,
            isFollowUp: followUpData.isFollowUp,
        }
    }
    
    // Build filters from intent
    const filters: Record<string, string> = {};
    if (intent.maxPrice) {
        filters.price_max = intent.maxPrice.toString();
        console.log('💰 Applying price filter:', filters.price_max);
    }
    
    const searchResults = await searchProducts({
        query: searchQuery,
        userId: userId,
        filters: filters,
        supabaseClient: supabase
    });

    if (searchResults && 'products' in searchResults && 'hasPreferences' in searchResults) {
        const products = searchResults.products || [];
        return {
            products,
            intent,
            isFollowUp: followUpData.isFollowUp,
            refinementType: followUpData.refinementType
        };
    }
    const products = Array.isArray(searchResults) 
        ? searchResults 
        : (searchResults as any).products || [];
    return {
        products,
        intent,
        isFollowUp: followUpData.isFollowUp,
        refinementType: followUpData.refinementType
    };
}


export async function detectFollowUp(
    currentMessage: string,
    previousMessages: Message[]
): Promise<FollowUpDetection> {
    // Edge case: No history = can't be follow-up
    if (!previousMessages || previousMessages.length === 0) {
        return { isFollowUp: false };
    }

    const previousUserMessages = previousMessages.filter(m => m.role === 'user');
    const lastUserMessage = previousUserMessages[previousUserMessages.length - 1];

    if (!lastUserMessage) return { isFollowUp: false };

    const prompt = `You are a search query optimizer for a fashion e-commerce system.
        Previous search: "${lastUserMessage.content}"
        Current message: "${currentMessage}"

        Task: Determine if this is a follow-up refinement, and create an optimal standalone query.

        REFINEMENT TYPES:
        - PRICE: Budget changes ("cheaper", "under $50") 
        - COLOR: Color changes ("in red", "make it blue", "actually black")
        - STYLE: Vibe changes ("more casual", "formal version")
        - GENERAL: Vague modifications ("something else", "different")
        - NONE: Completely new search (different item/topic)

        QUERY MERGING RULES:
        1. For COLOR refinements: Replace/override colors, don't append
        Example: "red dress" + "actually blue" → "blue dress" (NOT "red dress actually blue")
        2. For PRICE refinements: Add budget naturally
        Example: "blazer" + "under $100" → "blazer under $100"
        3. For STYLE refinements: Merge adjectives naturally
        Example: "blazer" + "more casual" → "casual blazer"
        4. For replacements (e.g., "actually", "no wait"): Fully replace the relevant part
        5. Always create a query that sounds like a SINGLE Google Shopping search

        Respond with JSON:
        {
        "isFollowUp": boolean,
        "refinementType": "price" | "color" | "style" | "general" | null,
        "standaloneQuery": string
    }`;

    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{
                role: 'user' as const,
                content: prompt
            }],
            response_format: { type: 'json_object' },
            temperature: 0.1,  
            max_tokens: 150  // Increased for standalone query generation
        });

        const result = JSON.parse(response.choices[0].message.content || '{}');

        if (result.isFollowUp === true && result.refinementType) {
            const validTypes = ['price', 'color', 'style', 'general'];
            const refinementType = validTypes.includes(result.refinementType) 
                ? result.refinementType 
                : 'general';

            return {
                isFollowUp: true,
                previousQuery: lastUserMessage.content,
                refinementType,
                standaloneQuery: result.standaloneQuery
            };
        }

        return { isFollowUp: false, standaloneQuery: result.standaloneQuery };

    } catch (error) {
        console.error('AI follow-up detection failed:', error);
        return { isFollowUp: false, standaloneQuery: currentMessage };
    }
}


export async function generateConversationTitle(
    firstMessage: string
): Promise<string> {

    const systemMessage = {
        role: 'system' as const,
        content: `Generate a concise, 3-6 word title that captures the user's fashion intent.
        If searching for items: Use "Hunting for [Item]", "[Item] Wishlist", or "The [Item] Edit".
        If asking for advice/outfits: Use "Styling [Item]", "[Occasion] Lookbook", or "[Vibe] Inspiration".
        Examples:
        "I need a dress for a beach wedding" → "Beach Wedding Guest Edit"
        "What shoes go with wide leg jeans?" → "Styling Wide Leg Jeans"
        "Cheap running shoes" → "Budget Activewear Search"
        "I want to look like '90s grunge" → "'90s Grunge Style Inspo"`
    }
    const userMessage = {
        role: 'user' as const,
        content: firstMessage
    };
    const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [systemMessage, userMessage],
        temperature: 0.7,
        max_tokens: 20
      });

    const title = response.choices[0].message.content?.trim() || 'New Conversation';
    return title.substring(0, 50);
}
