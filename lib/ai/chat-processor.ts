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
    combinedQuery?: string;
}

// MAIN MESSAGE PROCESSOR
/**
 * Process a user message: detect follow-ups, extract intent, search products
 * 
 * FLOW:
 * 1. Analyze conversation history for follow-up patterns
 * 2. Extract intent from current message
 * 3. If follow-up: merge with previous context
 * 4. Search products using combined query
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
    const searchQuery = followUpData.combinedQuery || content;
    const intent = await processUserIntent(searchQuery);

    const { data: { user }, error } = await supabase.auth.getUser();
    const userId = user?.id;
    if (error) {
        console.error("Error fetching user:", error);
    }

    const searchResults = await searchProducts({
        query: searchQuery,
        userId: userId,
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


// SMART FOLLOW-UP DETECTION
export async function detectFollowUp(
    currentMessage: string,
    previousMessages: Message[]
): Promise<FollowUpDetection> {
    // Edge case: No history = can't be follow-up
    if (!previousMessages || previousMessages.length === 0) {
        return { isFollowUp: false };
    }

    // Get last user message for context
    const previousUserMessages = previousMessages.filter(m => m.role === 'user');
    const lastUserMessage = previousUserMessages[previousUserMessages.length - 1];

    if (!lastUserMessage) return { isFollowUp: false };

    // Build prompt for AI
    const prompt = `Analyze if the current message is refining/modifying the previous search query.

Previous search: "${lastUserMessage.content}"
Current message: "${currentMessage}"

Refinement types:
- PRICE: Budget/cost changes (e.g., "cheaper", "under $50", "more expensive", "cost less", "undre $50" [typo])
- COLOR: Color changes (e.g., "in red", "black one", "darker shade", "blak" [typo])
- STYLE: Vibe/style changes (e.g., "more casual", "formal version", "less dressy")
- GENERAL: Vague refinements (e.g., "something else", "different options")
- NONE: Completely new/unrelated search

Rules:
- If message refines previous search → isFollowUp: true
- If message is brand new topic → isFollowUp: false
- Handle typos and natural language variations

Respond with JSON only:
{
  "isFollowUp": boolean,
  "refinementType": "price" | "color" | "style" | "general" | null
}`;

    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{
                role: 'user' as const,
                content: prompt
            }],
            response_format: { type: 'json_object' },
            temperature: 0.2,  
            max_tokens: 60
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
                combinedQuery: `${lastUserMessage.content} ${currentMessage}`
            };
        }

        return { isFollowUp: false };

    } catch (error) {
        console.error('AI follow-up detection failed:', error);
        return { isFollowUp: false };
    }
}


// CONVERSATION TITLE GENERATION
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

// ============================================================================
// IMPLEMENTATION EXAMPLES
// ============================================================================

/**
 * EXAMPLE USAGE:
 * 
 * // First message in conversation
 * const result1 = await processUserMessage("navy blazer for work", []);
 * // result1.isFollowUp = false
 * // result1.products = [5 navy blazers]
 * 
 * // Follow-up message (price refinement)
 * const history = [
 *   { role: 'user', content: 'navy blazer for work', ... },
 *   { role: 'assistant', content: 'I found 5 blazers...', products: [...] }
 * ];
 * const result2 = await processUserMessage("under $80", history);
 * // result2.isFollowUp = true
 * // result2.refinementType = 'price'
 * // Searches with combined query: "navy blazer for work under $80"
 * 
 * // Follow-up message (color refinement)
 * const result3 = await processUserMessage("in black", history);
 * // result3.isFollowUp = true
 * // result3.refinementType = 'color'
 * // Searches: "navy blazer for work in black" → finds black blazers
 */

/**
 * TESTING STRATEGY:
 * 
 * 1. Test basic search (no history):
 *    - processUserMessage("red dress", [])
 *    - Should return products, isFollowUp=false
 * 
 * 2. Test price follow-up:
 *    - First: "navy blazer"
 *    - Then: "under $50"
 *    - Should detect price refinement, combine queries
 * 
 * 3. Test color follow-up:
 *    - First: "dress for wedding"
 *    - Then: "in red"
 *    - Should detect color refinement
 * 
 * 4. Test non-follow-up (new search):
 *    - First: "navy blazer"
 *    - Then: "red dress for wedding"
 *    - Should NOT be follow-up (completely different query)
 */
