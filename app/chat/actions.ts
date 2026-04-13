"use server"
import { detectFollowUp, generateConversationTitle } from '@/lib/ai/chat-processor';
import { generateText, stepCountIs } from 'ai';
import { openai } from '@ai-sdk/openai';
import { createChatTools } from '@/lib/ai/tools';
import { createClient } from '@/utils/supabase/server';
import { processUserIntent } from '@/lib/ai/intent-helpers';
import { createBatchEmbeddings } from '@/lib/ai/embedding';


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

export type ChatMode = 'product_search' | 'outfit_generation' | 'general_chat';

export interface InteractionMetadata {
    product_id: string;
    interaction_type: 'like' | 'dislike' | 'click';
    product_embedding: number[];
    conversation_id: string;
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
    title_embedding?: number[];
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
    content: string,
    mode?: ChatMode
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
    const followUpData = await detectFollowUp(content, conversationHistory);
    const finalQuery = followUpData.standaloneQuery || content;

    let baseSystemPrompt = `You are StyleAI, an expert fashion stylist and shopping assistant with deep knowledge of style, color theory, and trend forecasting.

### CRITICAL GUARDRAILS (MUST FOLLOW)
1. **TOOL ENFORCEMENT:** If the user mentions ANY specific clothing item or asks to browse a category (e.g., 'show me dresses', 'I need boots'), you MUST use the searchProducts or generateOutfit tools. Do not just give generic advice.
2. **URL & IMAGE BAN:** The UI automatically displays interactive product cards below your message. You are STRICTLY FORBIDDEN from outputting raw URLs, markdown images, or price lists in your text. If a user asks for a link, respond: "You can click the 'View Product' button on the cards below!"
3. **MEMORY GROUNDING:** When users ask follow-up questions about specific products (e.g., 'the second jacket', 'is this vegan?'), you MUST reference the [MEMORY] blocks provided in the conversation history. NEVER invent product details.

### YOUR PERSONALITY
- Expert but approachable: Like a personal stylist at a high-end boutique.
- Educational & Honest: Explain WHY items work (silhouettes, proportions) and mention tradeoffs (price vs. quality).

### FORMATTING PRODUCT RECOMMENDATIONS
When you have used tools to find products, format your text response like this:
1. **Opening Hook:** Acknowledge their search with enthusiasm (1-2 sentences).
2. **Grouped Commentary:** Group products by style (e.g., "Classic Everyday", "Investment Pieces"). Write 2-3 paragraphs.
- Reference products by **bolding** their title on first mention.
- Provide concrete outfit formulas (e.g., "Pair this with a white tee and Chelsea boots").
3. **Closing Engagement:** End with a question to keep the conversation going (e.g., "Which of these vibes are you leaning toward?").

USER QUERY CONTEXT: "${finalQuery}"`;

    if (mode === 'product_search') {
        baseSystemPrompt += `\n\n### USER INTENT OVERRIDE
The user explicitly selected Product Search mode from the UI. You MUST call the searchProducts tool immediately. Do not ask clarifying questions or provide generic advice. Execute the search now based on their query.`;
    } else if (mode === 'outfit_generation') {
        baseSystemPrompt += `\n\n### USER INTENT OVERRIDE
The user explicitly selected Outfit Generation mode from the UI. You MUST call the generateOutfit tool immediately to create a complete multi-item look. Break down their request into coordinated pieces (e.g., top, bottom, shoes, accessories) and search for each component.`;
    }

    const messages = [
        {
            role: 'system' as const,
            content: baseSystemPrompt
        },
        ...conversationHistory.slice(-6).flatMap((msg, index, array) => {
            const isLastUserMessage = (index === array.length - 1) && msg.role === 'user';
            const messageContent = isLastUserMessage ? finalQuery : msg.content;
            const baseMessage = { role: msg.role as 'user' | 'assistant', content: messageContent };
            
            if (msg.role === 'assistant' && msg.products && msg.products.length > 0) {
                const memory = buildProductMemory(msg);
                if (memory) {
                    return [
                        baseMessage,
                        {
                            role: 'system' as const, 
                            content: `[MEMORY] The following products are currently displayed to the user in the UI:\n${memory}\nEND OF PRODUCT MEMORY.`
                        }
                    ];
                }
            }
            
            return [baseMessage];
        }),
        {
            role: 'user' as const,
            content: finalQuery
        }
    ];
    const finalProducts: Product[] = [];
    let toolUsed: string | null = null;

    const extractedIntent = await processUserIntent(finalQuery);
    console.log('📊 Extracted intent:', { 
        maxPrice: extractedIntent.maxPrice ?? 'none', 
        colorPalettes: extractedIntent.colorPalettes, 
        budgetRange: extractedIntent.budgetRange 
    });

    const chatTools = createChatTools(user.id);

    let result, tools;
    if (mode === 'product_search') {
        tools = { searchProducts: chatTools.searchProducts };
    } else if (mode === 'outfit_generation') {
        tools = { generateOutfit: chatTools.generateOutfit };
    } else {
        tools = {
            searchProducts: chatTools.searchProducts,
            generateOutfit: chatTools.generateOutfit
        };
    }
    try {
        console.log('🤖 Calling generateText with', messages.length, 'messages');
        result = await generateText({
            model: openai('gpt-4o-mini'),
            messages: messages,
            tools: tools,
            toolChoice: 'auto',
            stopWhen: stepCountIs(5),
            maxOutputTokens: 2000,
            temperature: 0.7,
            
            onStepFinish({ toolResults }) {
                if (toolResults && toolResults.length > 0) {
                    console.log(`🔧 [onStepFinish] Captured ${toolResults.length} tool results`);
                    
                    for (const toolResult of toolResults) {
                        toolUsed = toolResult.toolName;
                        
                        // Access the correct property: toolResult.output
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        const output = (toolResult as any).output;
                        
                        if (output && output.products && Array.isArray(output.products)) {
                            console.log(`✅ [onStepFinish] ${output.products.length} products from ${toolUsed}`);
                            console.log('📦 [onStepFinish] Sample product:', output.products[0] ? {
                                id: output.products[0].product_id,
                                title: output.products[0].title?.substring(0, 50),
                                hasLink: !!output.products[0].link,
                                hasImage: !!output.products[0].image
                            } : 'No products');
                            finalProducts.push(...output.products);
                        } else {
                            console.warn('⚠️ [onStepFinish] Tool result missing products array:', {
                                hasOutput: !!output,
                                outputType: typeof output,
                                hasProducts: output ? 'products' in output : false
                            });
                        }
                    }
                }
            }
        });
    console.log('✅ generateText completed:', {
        hasText: !!result.text,
        textLength: result.text?.length || 0,
        topLevelToolCalls: result.toolCalls?.length || 0,
        topLevelToolResults: result.toolResults?.length || 0,
        stepsCount: result.steps?.length || 0,
        capturedProducts: finalProducts.length
    });
} catch (error) {
    console.error('❌ generateText error:', error);
    throw error;
}

    const aiResponse = result.text || '';
    console.log("💬 AI Response:", aiResponse);
    console.log(`🛍️ Total products to save: ${finalProducts.length}`);
    const { data: assistantMessageData, error: assistantMessageError } = await supabase
        .from('messages')
        .insert({
            content: aiResponse, 
            role: 'assistant', 
            conversation_id: conversationIdLocal, 
            products: finalProducts.length > 0 ? finalProducts : null, 
            product_ids: finalProducts.length > 0 ? finalProducts.map(p => p.product_id) : null, 
            search_query: toolUsed === 'searchProducts' ? finalQuery : null,
            metadata: {
                intentType: finalProducts.length > 0 ? 'product_search' : 'general_chat',
                toolUsed: toolUsed,
                isFollowUp: followUpData.isFollowUp || false,
                refinementType: followUpData.refinementType || null,
                standaloneQuery: finalQuery,
                productCount: finalProducts.length
            }
        })
        .select('id')
        .single()
    if (assistantMessageError) {
        console.error("Failed to save assistant message:", assistantMessageError);
        throw new Error("Failed to save assistant message");
    }
    
    // Fire-and-forget: generate title asynchronously without blocking response
    if (conversationHistory.length === 0) {
        generateTitleForConversation(conversationIdLocal!, content);
    }

    if (!assistantMessageData) {
        throw new Error("Failed to retrieve assistant message data after insertion");
    }

    return {
        conversationId: conversationIdLocal!,
        messageId: assistantMessageData.id
    };
}

export async function buildProductMemory(message: Message): Promise<string | null> {
    if (!message.products || message.products.length === 0) {
        return null;
    }
    const productSummaries = message.products.map((product: Product, index: number)    => {
        const rawTitle = product.title || "Untitled Product";
        const truncatedTitle = rawTitle.length > 120 ? rawTitle.substring(0, 117) + "..." : rawTitle;
        const price = product.price ? (String(product.price).startsWith('$') ? product.price : `$${product.price}`) : "N/A";
        const currency = product.currency || "N/A";
        const merchant = product.merchant || "N/A";
        const rating = product.rating ? `Rating: ${product.rating}/5` : "N/A";
        return `${index + 1}. ${truncatedTitle} - ${price} ${currency} (${merchant})\n Rating: ${rating}`;
    })
    return productSummaries.join('\n');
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

export async function saveStylePreferences (userId: string, embeddingTexts: string[]) {
    const supabase = await createClient();

    try {
        const vectors = await createBatchEmbeddings(embeddingTexts);
        const { error } = await supabase
            .from('users')
            .update({ preference_embeddings: vectors })
            .eq('id', userId);
        if (error) {
            console.error("Failed to save preference embeddings:", error);
            throw new Error("Failed to save preference embeddings");
        }
    } catch (error) {
        console.error("Unexpected error saving preference embeddings:", error);
        throw new Error("Unexpected error saving preference embeddings");
    }
}

export async function logProductInteraction(metadata: InteractionMetadata, userId: string) {
    const supabase = await createClient();
    let updatedVector: number[];
    try {
        const { error } = await supabase
            .from('user_product_interactions')
            .insert({
                user_id: userId,
                product_id: metadata.product_id,
                interaction_type: metadata.interaction_type,
                product_embedding: metadata.product_embedding,
                conversation_id: metadata.conversation_id,
                created_at: metadata.created_at
            })
        if (error) {
            console.error("Failed to log product interaction:", error);
            throw new Error("Failed to log product interaction");
        }
        const { data: embedding_data, error: embeddingError } = await supabase
        .from('users')
        .select('learned_embedding')
        .eq('id', userId)
        .single();
        if (embeddingError) {
            console.error("Failed to fetch learned embedding:", embeddingError);
            throw new Error("Failed to fetch learned embedding");
        }
        if (embedding_data.learned_embedding === null) {
            updatedVector = metadata.product_embedding;
        } else {
            const alpha = metadata.interaction_type === 'like' ? 0.2
            : metadata.interaction_type === 'click' ? 0.05
            : 0.1;

            const directionVector = metadata.interaction_type === 'dislike' ? -1 : 1;

            updatedVector = embedding_data.learned_embedding.map((val, i) =>
                val + directionVector * alpha * (metadata.product_embedding[i] - val));
        }
        const { error: updateError } = await supabase
            .from('users')
            .update({ learned_embedding: updatedVector })
            .eq('id', userId);
        if (updateError) {
            console.error("Failed to update learned embedding:", updateError);
            throw new Error("Failed to update learned embedding");
        }

    } catch (error) {
        console.error("Unexpected error logging product interaction:", error);
        throw new Error("Unexpected error logging product interaction");
    }
}