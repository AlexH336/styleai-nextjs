import { stepCountIs, streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { createClient } from '@/utils/supabase/server';
import { createChatTools, stripInternalFields } from '@/lib/ai/tools';
import { generateConversationTitle } from '@/lib/ai/chat-processor';
import { Product } from '@/app/chat/actions';
import { convertToModelMessages } from 'ai';

/**
 * Strips title_embedding and scoreBreakdown from product objects inside tool-result
 * message parts BEFORE they are passed to convertToModelMessages. This prevents
 * ~7,680 floats per response from polluting the model context on subsequent turns.
 * The execute() return values are NOT touched here — full products survive for the
 * DB write (onFinish) and client-side interaction logging (ProductCard).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function stripHeavyFieldsFromMessages(messages: any[]): any[] {
    return messages.map(msg => {
        if (!Array.isArray(msg.parts)) return msg;
        return {
            ...msg,
            parts: msg.parts.map((part: Record<string, unknown>) => {
                if (
                    typeof part.type === 'string' &&
                    part.type.startsWith('tool-') &&
                    part.state === 'output-available'
                ) {
                    const output = part.output as Record<string, unknown> | undefined;
                    const input = part.input as Record<string, unknown> | undefined;

                    // Strip maxPrice from tool call input — prevents the model from echoing
                    // a stale price value from a prior turn into the current tool call.
                    let cleanInput = input;
                    if (input && 'maxPrice' in input) {
                        // eslint-disable-next-line @typescript-eslint/no-unused-vars
                        const { maxPrice: _removed, ...rest } = input;
                        cleanInput = rest;
                    }

                    // Strip heavy embedding/score fields from output products.
                    const cleanOutput = (output?.products && Array.isArray(output.products))
                        ? {
                            ...output,
                            products: (output.products as Record<string, unknown>[]).map(stripInternalFields)
                          }
                        : output;

                    return { ...part, input: cleanInput, output: cleanOutput };
                }
                return part;
            })
        };
    });
}

// Injects a base64 image part into the last user message of an already-converted
// CoreMessage array so the vision model can see the uploaded image alongside the text.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function injectImageIntoLastUserMessage(messages: any[], imageDataUrl: string): any[] {
    const mimeType = imageDataUrl.match(/^data:([^;]+);/)?.[1] ?? 'image/jpeg';
    const base64 = imageDataUrl.replace(/^data:[^;]+;base64,/, '');

    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].role === 'user') { lastUserIdx = i; break; }
    }
    if (lastUserIdx === -1) return messages;

    const msg = messages[lastUserIdx];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existingContent: any[] = typeof msg.content === 'string'
        ? [{ type: 'text' as const, text: msg.content }]
        : [...msg.content];

    return [
        ...messages.slice(0, lastUserIdx),
        { ...msg, content: [...existingContent, { type: 'image' as const, image: base64, mimeType }] },
        ...messages.slice(lastUserIdx + 1),
    ];
}

export const maxDuration = 60;

export async function POST(request: Request) {
    const { messages, conversationId, mode, imageBase64 } = await request.json();
    console.log('[INFO] POST /api/chat received | conversationId:', conversationId, '| mode:', mode);

    const lastPart = messages.at(-1)?.parts?.find((p: {type: string}) => p.type === 'text');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const lastUserMessage = (lastPart as any)?.text ?? '';
    const countryCode = request.headers.get('x-vercel-ip-country') ?? 'us';

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (!user || authError) {
        return new Response(JSON.stringify({ error: "User not authenticated" }), { status: 401 });
    }
    console.log('[INFO] User authenticated:', user.id);

    const { data: userProfile, error: userProfileError } = await supabase
        .from('users')
        .select('monthly_search_count, gender, lifestyle_category, onboarding_status')
        .eq('id', user.id)
        .single();
    if (userProfileError) {
        console.error("Error fetching search count:", userProfileError);
        return new Response(JSON.stringify({ error: "Failed to retrieve user data" }), { status: 500 });
    }

    console.log('[INFO] Profile loaded | search count:', userProfile.monthly_search_count);

    if (userProfile.monthly_search_count >= 15) {
        return new Response(JSON.stringify({ error: "Monthly search limit exceeded" }), { status: 429 });
    }

    const profileSection = userProfile?.onboarding_status === 'completed'
        ? `Gender preference: ${userProfile.gender ?? 'Not specified'}\nLifestyle: ${userProfile.lifestyle_category ?? 'Not specified'}`
        : 'No profile on file. Use broad, gender-neutral preferences unless the user specifies otherwise.';

    const systemPrompt = `### ROLE
You are StyleAI, a sharp and knowledgeable personal fashion stylist. Help users find clothing items, build outfits, and get styling advice. Be direct, confident, and concise.

### USER PROFILE
${profileSection}

### TOOL USE RULES
You have two tools: \`searchProducts\` and \`generateOutfit\`.

Use \`searchProducts\` when the user asks for a specific clothing item or wants to browse a category.
Use \`generateOutfit\` when the user asks for a full outfit or complete look.
Do not call any tool for general fashion questions that have no purchase intent.

The \`query\` argument is a precise Google Shopping search string.

**Search query context rules:**
- **Refining the same product** (colour, material, style modifier): carry over all prior attributes. "Make it leather" after "black jacket" → query is "black leather jacket".
- **New product category**: start completely fresh. Do NOT append the prior product's name or nouns. "Find me a top to wear with it" after "beige cargo pants" → query is "fitted top womens". Never "fitted top womens beige cargo pants".
Inherit only attributes that describe the *new item*, never the prior one.

The \`maxPrice\` argument must be set ONLY when the user explicitly states a price limit in their current message.

If the user says nothing about price, omit \`maxPrice\` entirely. Do not supply any default value.

### PRODUCT SEARCH BEHAVIOUR
The tool returns exactly 5 products. Each product has a \`rank\` field (1–5) — rank 1 is the highest-scoring result and appears as the leftmost card on the user's screen. Write one paragraph per product in rank order: rank 1 first, rank 5 last. Do not reorder, regroup, or sort by style.

Example output for 2 products returned in this order: [Polo Shirt A, Chino B]

**Polo Shirt A** is a clean, versatile pick that anchors the smart-casual brief well. Wear it tucked into tailored trousers for meetings, or half-tucked with slim chinos for after-work drinks.

**Chino B** keeps the palette neutral and the silhouette relaxed without losing the polished edge. Pair with white sneakers to lean casual, or leather loafers to dress it back up.

Which of these fits the vibe you were going for?

### OUTFIT GENERATION BEHAVIOUR
The tool searches multiple categories in parallel and returns one item per category. Write about each piece in order: top → bottom → shoes → any additional items the request requires (outerwear for winter, a bag for a formal occasion). Explain how the pieces work together as a complete look. Include exactly one item per category — never two tops, never two pairs of shoes.

### RESPONSE FORMAT
After tool results: products are ranked #1 through #5. Write in rank order — #1 first, #5 last. Bold each product name, one paragraph per item describing why it fits the request and one concrete styling suggestion. Close with a short question to continue the conversation.
For general fashion conversation: natural prose. Use bullet lists only if the user requests them.

### HARD CONSTRAINTS
Do not output raw URLs, markdown image syntax, or price lists. The UI renders product cards automatically — reference products by name only.
Do not state any product detail that is not in the tool result. If it is not in the data, do not say it.
If the user asks about anything unrelated to fashion or clothing, politely decline and redirect to styling.`;
       
        const { searchProducts, generateOutfit, getStoredProducts } = createChatTools(user.id, countryCode);

        // firstStepToolChoice is only applied on step 0 via prepareStep.
        // Subsequent steps get 'auto' so the model can generate text after the tool result.
        const firstStepToolChoice = mode === 'product_search'
            ? { type: 'tool' as const, toolName: 'searchProducts' as const }
            : mode === 'outfit_generation'
            ? { type: 'tool' as const, toolName: 'generateOutfit' as const }
            : 'auto' as const;

        // see if new conversation
        let activeConversationId = conversationId;
        if (!activeConversationId) {
                const { data: newConv, error: conversationError } = await supabase.from('conversations').insert({
                user_id: user.id,
                title: 'New Conversation'
            })
            .select('id')
            .single();
            if (conversationError) {
                console.error("Error creating conversation:", conversationError);
                return new Response(JSON.stringify({ error: "Failed to create conversation" }), { status: 500 });
            }
            activeConversationId = newConv.id;
        }
        
        console.log('[INFO] Active conversation:', activeConversationId);

        // save user message before processing
        const { error: messageError } = await supabase.from('messages').insert({
            conversation_id: activeConversationId,
            role: 'user',
            content: lastUserMessage,
        });
        if (messageError) {
            console.error("Error saving user message:", messageError);
            return new Response(JSON.stringify({ error: "Failed to save message" }), { status: 500 });
        }
        // now try doing the AI response with tools
        console.log('[INFO] Generating response...');
        try {
            const convertedMessages = await convertToModelMessages(stripHeavyFieldsFromMessages(messages));
            const finalMessages = imageBase64
                ? injectImageIntoLastUserMessage(convertedMessages, imageBase64)
                : convertedMessages;

            const result = await streamText({
                model: openai("gpt-5.4-mini"),
                messages: finalMessages,
                tools: { searchProducts, generateOutfit },
                prepareStep: ({ stepNumber }) => {
                    if (stepNumber === 0) {
                        return { toolChoice: firstStepToolChoice };
                    }
                    return { toolChoice: 'auto' as const };
                },
                system: systemPrompt,
                stopWhen: stepCountIs(5),
                maxOutputTokens: 1500,
                onFinish: async ({text, toolCalls, toolResults, steps, totalUsage}) => {
                    // Full product objects come from the tool closure store, not from
                    // step.toolResults — execute() returns lean objects to the model.
                    const storedEntries = getStoredProducts();
                    const allProducts: Product[] = storedEntries.flatMap(e => e.products as unknown as Product[]);
                    let searchQuery: string | null = null;
                    for (const entry of storedEntries) {
                        if (entry.query) searchQuery = entry.query;
                        if (entry.itemsSearched) searchQuery = entry.itemsSearched.map(i => i.query).join(' + ');
                    }

                    const seen = new Set<string>();
                    const deduplicatedProducts = allProducts.filter(p => {
                        if (seen.has(p.product_id)) return false;
                        seen.add(p.product_id);
                        return true;
                    });

                    // Strip title_embedding + scoreBreakdown before writing to DB —
                    // these are only needed during the in-memory scoring pass.
                    const cleanProducts = deduplicatedProducts.map(
                        p => stripInternalFields(p as unknown as Record<string, unknown>)
                    );

                    // Count live SerpAPI calls (cache hits don't count).
                    const totalSerpCalls = storedEntries.reduce((acc, e) => acc + (e.serpCallCount ?? 0), 0);

                    const didUseTool = steps.some(step => step.toolCalls?.some(call => call.toolName === 'searchProducts' || call.toolName === 'generateOutfit'));
                    if (didUseTool) {
                        const {error} = await supabase.rpc('increment_monthly_search_count');
                        if (error) {
                            console.error("Error incrementing search count:", error);
                        }
                    }

                    if (!conversationId){
                        const conversationTitle = await generateConversationTitle(lastUserMessage);
                        const { error: titleError } = await supabase.from('conversations').update({ title: conversationTitle }).eq('id', activeConversationId);
                        if (titleError) {
                            console.error("Error updating conversation title:", titleError);
                        }
                    }

                    const { error: messageError } = await supabase.from('messages').insert({
                        conversation_id: activeConversationId,
                        role: 'assistant',
                        content: text,
                        products: cleanProducts.length > 0 ? cleanProducts : null,
                        search_query: searchQuery,
                        prompt_tokens: totalUsage?.inputTokens ?? null,
                        completion_tokens: totalUsage?.outputTokens ?? null,
                        serp_calls: totalSerpCalls,
                        metadata: {
                            tool_calls: toolCalls,
                            tool_results: toolResults
                        }
                    });
                    if (messageError) {
                        console.error("Error saving assistant message:", messageError);
                    }
                    console.log('[INFO] Stream finished | text length:', text.length, '| prompt tokens:', totalUsage?.inputTokens, '| completion tokens:', totalUsage?.outputTokens, '| serp calls:', totalSerpCalls);
            }
            });
            console.log('[INFO] Sending response stream');
            return result.toUIMessageStreamResponse({
                headers: {
                    'X-Conversation-Id': activeConversationId
                }
            });
        } catch (error) {
            console.error("Error during AI processing:", error);
            return new Response(JSON.stringify({ error: "AI processing failed" }), { status: 500 });
        }

}