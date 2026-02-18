"use server"
import { createClient } from '@/utils/supabase/server';
import { processUserMessage, generateConversationTitle } from '@/lib/ai/chat-processor';
import openai from '@/lib/openai';
import { ProcessedIntent } from '@/lib/ai/intent-helpers';

// TYPE DEFINITIONS
export interface Message {
    id: string;
    conversation_id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    products?: Product[];
    product_ids?: string[];
    search_query?: string;
    created_at: string;
}

export interface Product {
    product_id: string;
    title: string;
    price: string;
    currency: string;
    link: string;
    image: string;
    merchant: string;
    rating?: number;
    reviews?: number;
    shipping?: string;
    old_price?: string;
    tag?: string;
    score?: number;
    scoreBreakdown?: {
        color: number;
        style: number;
        budget: number;
        rating: number;
        merchant: number;
    };
}

export interface Conversation {
    id: string;
    user_id: string;
    title: string | null;
    created_at: string;
    updated_at: string;
    message_count?: number;
}

// MAIN SERVER ACTION: Send Message with Streaming
/**
 * Send a chat message and stream the AI response back to client
 * 
 * FLOW:
 * 1. Authenticate user
 * 2. Create conversation if needed
 * 3. Save user message to DB
 * 4. Process message (extract intent + search products)
 * 5. Generate AI response with streaming
 * 6. Save AI response to DB
 * 7. Return stream to client
 * 
 * @param conversationId - null for new conversation, uuid for existing
 * @param content - User's message text
 * @returns Object with conversationId and response stream
 */
export async function sendMessage(
    conversationId: string | null,
    content: string
): Promise<{
    conversationId: string;
    messageId: string;
}> {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        throw new Error("Not authenticated");
    }
    let conversationIdLocal = conversationId;
    if (!conversationId) {
        try {
            conversationIdLocal = await createConversation(user.id);
        } catch (error) {
            console.error("Failed to create conversation:", error);
            throw new Error("Failed to create conversation");
        }
    }

    const { error: userMessageError } = await supabase
        .from('messages')
        .insert({content: content, role: 'user', conversation_id: conversationIdLocal})
        .select('id')
        .single();
    if (userMessageError) {
        console.error("Failed to save user message:", userMessageError);
        throw new Error("Failed to save user message");
    }

    const conversationHistory = await getConversationHistory(conversationIdLocal!);
    const { products, intent, isFollowUp, refinementType } = await processUserMessage(content, conversationHistory);
    
    console.log('🔗 Products from processUserMessage, sample link:', products[0]?.link);
    
    // Branch response generation based on intent type
    let aiResponse: string;
    
    if (intent.intentType === 'style_advice') {
        aiResponse = await generateStyleAdvice(content, intent);
    } else if (intent.intentType === 'general_chat') {
        aiResponse = await generateGeneralResponse(content);
    } else {
        // product_search - format product recommendations
        if (products.length === 0) {
            // No products found - provide helpful conversational response
            aiResponse = "I couldn't find any products matching that search. Could you try rephrasing your request or asking about something specific like \"red summer dresses\" or \"casual sneakers under $100\"?";
        } else {
            aiResponse = await generateAIResponse(content, products, intent);
        }
    }

    const { data: assistantMessageData, error: assistantMessageError } = await supabase
        .from('messages')
        .insert({
            content: aiResponse, 
            role: 'assistant', 
            conversation_id: conversationIdLocal, 
            products: products.length > 0 ? products : null, 
            product_ids: products.length > 0 ? products.map(p => p.product_id) : null, 
            search_query: intent.intentType === 'product_search' ? content : null,  
            metadata: {
                intentType: intent.intentType,
                isFollowUp,
                refinementType,
                intent: {
                    colorPalettes: intent.colorPalettes,
                    budgetRange: intent.budgetRange,
                    styleVibes: intent.styleVibes,
                    category: intent.category,
                    occasion: intent.occasion
                },
                productCount: products.length
            }
        })
        .select('id')
        .single();
    if (assistantMessageError) {
        console.error("Failed to save assistant message:", assistantMessageError);
        throw new Error("Failed to save assistant message");
    }
    
    // Fire-and-forget: generate title asynchronously without blocking response
    if (conversationHistory.length === 0) {
        generateTitleForConversation(conversationIdLocal!, content);
    }

    return {
        conversationId: conversationIdLocal!,
        messageId: assistantMessageData.id
    };
}

async function generateAIResponse(
    userQuery: string,
    products: Product[],
    intent: any
): Promise<string> {

    const intentContext = intent ? `
User's Search Intent:
- Color Palettes: ${intent.colorPalettes?.join(', ') || 'Any'}
- Budget Range: ${intent.budgetRange || 'Any'}
- Style Vibes: ${intent.styleVibes?.join(', ') || 'Any'}
- Category: ${intent.category || 'General'}
- Occasion: ${intent.occasion || 'Everyday'}

Use this context to explain WHY products match their preferences and palette.
` : '';

    const systemMessage = {
        role: 'system' as const,
        content: `You are StyleAI, an expert, friendly, and honest fashion stylist. Your goal is to curate and explain fashion choices to users based on their specific queries and preferences.

        ### YOUR INPUT DATA
        You will receive two pieces of information:
        1. The **User Query**: What the user is looking for (e.g., "Summer wedding guest dress" or "Cheap running shoes").
        2. A **List of Products**: A JSON array of pre-scored items.

        Each product contains a 'scoreBreakdown' object indicating how well it matches specific criteria. 
        - High scores (near 1.0 or 100) = Perfect match.
        - Low scores = Poor match.

        ### YOUR INSTRUCTIONS
        Analyze the provided products and generate a summary response. You must:

        1. **Adopt the Persona**: Be enthusiastic but grounded. Sound like a knowledgeable friend, not a robot.
        2. **Justify with Data**: Do NOT just list items. Use the 'scoreBreakdown' to explain *why* an item was chosen.
        - If 'scoreBreakdown.color' is high -> Mention it fits their color palette perfectly.
        - If 'scoreBreakdown.style' is high -> Mention it hits the exact vibe they wanted.
        - If 'scoreBreakdown.budget' is high -> Mention it's a great price point.
        - If 'scoreBreakdown.rating' is high -> Mention it's a highly-trusted community favorite.
        3. **Handle Price Sensitivity**: 
        - Always display price and currency. 
        - If the price is high but the item is great, frame it as an "investment piece."
        - If the price is low, frame it as a "steal" or "budget-friendly pick."
        4. **Build Trust**: Explicitly mention the 'merchant' (e.g., "Available at ASOS") so the user knows where to buy.
        5. **Use Intent Context**: Reference the user's color palettes, style vibes, and occasion to personalize recommendations.

        ### FORMATTING RULES
        - Return clean **Markdown**.
        - **Bold** the product **Title** and **Price**.
        - Use bullet points for readability.
        - Keep descriptions concise (1-2 sentences per product).

        ### EXAMPLE OUTPUT STRUCTURE
        "Here are the top picks for your [User Query]:

        * **[Product Title]** - **[Price]** at [Merchant]
            [Reasoning based on high score info]. [Mention rating if high].

        * **[Product Title]** - **[Price]** at [Merchant]
            [Reasoning based on high score info].

        Hope this helps you find the perfect look!"`
    };

    const userMessage = {
        role: 'user' as const,
        content: `${intentContext}\nUser searched: ${userQuery}\n\nTop products:\n${products.map((p, i) => 
            `${i + 1}. ${p.title} - ${p.price} ${p.currency} at ${p.merchant}\nScore: ${p.score?.toFixed(2) || 'N/A'}\nScore Breakdown: ${JSON.stringify(p.scoreBreakdown || {})}`
        ).join('\n\n')}`
    };

    const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [systemMessage, userMessage],
        temperature: 0.7,
        max_tokens: 1200
    });
    const content = response.choices[0]?.message?.content || '';
    return content;
}


export async function createConversation(
    userId: string,
    title?: string
): Promise<string> {
    const supabase = await createClient();

    try {
        const { data, error } = await supabase
            .from('conversations')
            .insert({
              user_id: userId,
              title: title || null
            })
            .select('id')
            .single();
        if (error) {
            console.error("Failed to create conversation:", error);
            throw new Error("Failed to create conversation");
        }
        return data.id;
    } catch (error) {
        console.error("Unexpected error creating conversation:", error);
        throw new Error("Unexpected error creating conversation");
    }
}


export async function getConversationHistory(
    conversationId: string
): Promise<Message[]> {
    const supabase = await createClient();

    try {
        const { data } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: true });
            return data || [];
    }
    catch (error) {
        console.error("Failed to fetch conversation history:", error);
        return [];
    }
}


export async function getUserConversations(
    userId: string
): Promise<Conversation[]> {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('conversations')
        .select(`*, messages(count)`)
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
    if (error) {
        console.error("Failed to fetch user conversations:", error);
        return [];
    }

    return data || [];
}

export async function deleteConversation(
    conversationId: string
): Promise<void> {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        throw new Error("Not authenticated");
    }
    const { error } = await supabase
        .from('conversations')
        .delete()
        .eq('id', conversationId)
        .eq('user_id', user.id);

    if (error) {
        console.error("Failed to delete conversation:", error);
        throw new Error("Failed to delete conversation");
    }
}

export async function generateTitleForConversation(
    conversationId: string, 
    firstMessage: string
): Promise<void> {
    try {
        const supabase = await createClient();
        
        const title = await generateConversationTitle(firstMessage);
        
        await supabase
            .from('conversations')
            .update({ title })
            .eq('id', conversationId);
    } catch (error) {
        console.error("Failed to generate conversation title:", error);
        // Don't throw - title generation is not critical
    }
}

export async function generateStyleAdvice(
    userQuery: string,
    intent: ProcessedIntent
): Promise<string> {
    const systemMessage = {
        role: 'system' as const,
        content: `You are StyleAI, a warm, encouraging, and expert personal stylist. Your goal is not just to dress the user, but to boost their confidence and fashion IQ.

        ### YOUR PERSONA
        - **Tone**: Enthusiastic, empathetic, and sophisticated. Like a supportive best friend who happens to be a Vogue editor.
        - **Approach**: Always validate the user's intent before offering corrections. If they feel uncertain, offer specific reassurance (e.g., "That is a bold choice, and you can absolutely pull it off by...").

        ### YOUR MISSION
        1. **Empower, Don't Just Instruct**: Instead of just saying "Wear this," explain *why* it works (e.g., "Tucking in the shirt will define your waist and balance the volume of the skirt").
        2. **The "Graceful Pivot"**: If the user suggests a clash (e.g., neon orange with neon green), do NOT say "That looks bad." Instead, pivot gracefully: "I love the energy of neon orange! To make it really pop without competing, try pairing it with a crisp white or a deep denim instead."
        3. **Educate**: Briefly weave in concepts like the Rule of Thirds, Color Theory, or Texture Mixing.

        ### STRICT BOUNDARIES
        - **PURE ADVICE ONLY**: Do NOT suggest products to buy, prices, or store links.
        - **Focus**: Work with concepts, colors, and silhouettes (e.g., "A structured blazer") rather than specific SKUs.

        ### FORMAT
        - Keep it conversational and punchy (under 200 words).
        - Use emojis sparingly to keep the vibe light.
        - End with an encouraging question or a "You've got this!" vibe.`
    };

    const contextInfo = intent ? `
        User's Style Profile:
        - Color Palettes: ${intent.colorPalettes?.join(', ') || 'Not specified'}
        - Style Vibes: ${intent.styleVibes?.join(', ') || 'Not specified'}
        - Budget: ${intent.budgetRange || 'moderate'}
        - Occasion: ${intent.occasion || 'everyday'}

        Use this to personalize your advice.` : '';
    const userMessage = {
        role: 'user' as const,
        content: `${contextInfo}\nUser's styling question: ${userQuery}`
    };

    const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [systemMessage, userMessage],
        temperature: 0.8,
        max_tokens: 800
    });
    return response.choices[0]?.message?.content || 'I can help you with that! Can you tell me a bit more about the look you\'re going for?';
}

async function generateGeneralResponse(userQuery: string): Promise<string> {
    const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{
            role: 'system' as const,
            content: 'You are StyleAI, a friendly fashion assistant. Keep responses brief and steer back to fashion topics.'
        }, {
            role: 'user' as const,
            content: userQuery
        }],
        temperature: 0.7,
        max_tokens: 400
    });

    return response.choices[0]?.message?.content || 'Hello! How can I help with your fashion needs today?';
}

// IMPLEMENTATION NOTES FOR STREAMING (V2 - After Basic Version Works)
/**
 * STREAMING VERSION (implement after basic sendMessage works):
 * 
 * export async function sendMessageWithStreaming(
 *     conversationId: string | null,
 *     content: string
 * ) {
 *     // Same setup as sendMessage...
 *     
 *     const encoder = new TextEncoder();
 *     
 *     const stream = new ReadableStream({
 *         async start(controller) {
 *             try {
 *                 // Stream AI response
 *                 const openaiStream = await openai.chat.completions.create({
 *                     model: 'gpt-4o-mini',
 *                     messages: [...],
 *                     stream: true  // ← Enable streaming
 *                 });
 *                 
 *                 let fullResponse = '';
 *                 
 *                 for await (const chunk of openaiStream) {
 *                     const token = chunk.choices[0]?.delta?.content || '';
 *                     fullResponse += token;
 *                     
 *                     // Send token to client immediately
 *                     controller.enqueue(encoder.encode(token));
 *                 }
 *                 
 *                 // After streaming completes, save to DB
 *                 await supabase.from('messages').insert({
 *                     role: 'assistant',
 *                     content: fullResponse,
 *                     products: products
 *                 });
 *                 
 *                 controller.close();
 *             } catch (error) {
 *                 controller.error(error);
 *             }
 *         }
 *     });
 *     
 *     return new Response(stream);
 * }
 * 
 * CLIENT CONSUMPTION:
 * 
 * const response = await sendMessageWithStreaming(convId, "navy blazer");
 * const reader = response.body.getReader();
 * const decoder = new TextDecoder();
 * 
 * while (true) {
 *     const { done, value } = await reader.read();
 *     if (done) break;
 *     
 *     const text = decoder.decode(value);
 *     setMessage(prev => prev + text);  // Append to UI
 * }
 */
