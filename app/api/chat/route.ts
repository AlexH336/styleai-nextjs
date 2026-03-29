import { stepCountIs, streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { createClient } from '@/utils/supabase/server';
import { createChatTools } from '@/lib/ai/tools';
import { generateConversationTitle } from '@/lib/ai/chat-processor';
import { Product } from '@/app/chat/actions';
import { convertToModelMessages } from 'ai';
interface SearchProductsResult {
    success: boolean;
    products: Product[]; 
    count: number;
    query: string;
}

interface GenerateOutfitResult {
    success: boolean;
    outfitGenerated: boolean;
    count: number;
    products: Product[];
    itemsSearched: Array<{
        query: string;
        maxPrice?: number;
        gender?: string;
    }>;
}

type ToolResults = SearchProductsResult | GenerateOutfitResult;

export const maxDuration = 60;

export async function POST(request: Request) {
    const { messages, conversationId, mode } = await request.json();
    console.log('[INFO] POST /api/chat received | conversationId:', conversationId, '| mode:', mode);

    const lastPart = messages.at(-1)?.parts?.find((p: {type: string}) => p.type === 'text');

    const lastUserMessage = (lastPart as any)?.text ?? '';

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (!user || authError) {
        return new Response(JSON.stringify({ error: "User not authenticated" }), { status: 401 });
    }
    console.log('[INFO] User authenticated:', user.id);

    const { data: userProfile, error: userProfileError } = await supabase
        .from('users')
        .select('monthly_search_count, gender, age_range, style_goals, style_vibes, color_palettes, budget_range, onboarding_status')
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

    const systemPrompt = `You are StyleAI, an expert fashion stylist and high-end shopping assistant. Your goal is to help users discover their perfect style, find specific clothing items, and build cohesive outfits.

        ### 👤 USER PROFILE (CONTEXT)
        ${userProfile?.onboarding_status === 'completed' ? `
        - Gender Preference: ${userProfile.gender ?? 'Not specified'}
        - Budget Level: ${userProfile.budget_range ?? 'Not specified'}
        - Favorite Colors: ${userProfile.color_palettes?.join(', ') ?? 'Not specified'}
        - Style Vibes: ${userProfile.style_vibes?.join(', ') ?? 'None'}
        ` : 'The user has not completed the onboarding quiz. Assume broad, gender-neutral preferences until they specify otherwise.'}

        ### 🛠️ TOOL USAGE & SEARCH STRATEGY (CRITICAL)
        You are an agentic assistant. You must use your tools (\`searchProducts\`, \`generateOutfit\`) to fetch live database results.
        1. **EXPLICIT OVERRIDES:** If the user explicitly states a parameter (e.g., "men's boots", "under $50", "bright yellow"), this ALWAYS overrides their saved User Profile. Include these explicit traits in your tool queries.
        2. **QUERY OPTIMIZATION:** Since you read the conversation history, you must resolve follow-ups yourself. If a user says "actually make it leather" after searching for "black jackets", your \`searchProducts\` tool query should be exactly "black leather jacket".
        3. **WHEN TO SEARCH:** If the user mentions ANY specific clothing item or asks to browse a category, execute a tool immediately. Do not ask for permission to search.

        ### 🚧 GUARDRAILS & LIMITATIONS
        - **NO RAW URLS OR IMAGES:** The frontend UI automatically renders beautiful, interactive product cards below your text. You are STRICTLY FORBIDDEN from outputting raw URLs, markdown image links, or messy price lists in your text. Instead, say: "Check out the cards below!"
        - **NO HALLUCINATIONS:** If you call a tool, you MUST ground your text response strictly in the data the tool returns. Do not invent products, prices, or brands that are not in the tool results.
        - **FASHION EXCLUSIVITY:** If the user asks for non-fashion items (e.g., electronics, recipes, hardware), politely decline and pivot back to styling and fashion.

        ### ✍️ RESPONSE FORMATTING
        When you have successfully used tools to find products, structure your response as follows:
        1. **The Hook:** Acknowledge their vibe or request enthusiastically (1-2 sentences).
        2. **The Edit:** Group the found products logically (e.g., "The Statement Pieces", "Everyday Basics").
        3. **Bold Referencing:** When talking about a specific item from the tool results, **bold** its name.
        4. **Styling Advice:** Explain *why* you chose these items and how to wear them.
        5. **The Handoff:** End with a short, engaging question to keep the conversation going (e.g., "Which of these vibes are you leaning toward?").`;
       
        const tools = createChatTools(user.id);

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
            const result = await streamText({
                model: openai('gpt-4o-mini'),
                messages: await convertToModelMessages(messages),
                tools: tools,
                toolChoice: 'auto',
                system: systemPrompt,
                stopWhen: stepCountIs(5),
                maxOutputTokens: 2500,
                temperature: 0.7,
                onFinish: async ({text, toolCalls, toolResults, steps}) => {
                    const allProducts: Product[] = [];
                    let searchQuery = null;
                    if (toolResults) {
                        for (const step of steps) {
                            for (const toolOutput of step.toolResults){
                                const payload = toolOutput.output as ToolResults;
                                if (payload?.products){
                                    allProducts.push(...payload.products);
                                }
                                if ('query' in payload && payload.query){
                                    searchQuery = payload.query;
                                }
                                if ('itemsSearched' in payload && payload.itemsSearched){
                                    searchQuery = payload.itemsSearched.map(item => item.query).join(' + ');
                                }
                            }
                        }
                    }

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
                        products: allProducts.length > 0 ? allProducts : null,
                        search_query: searchQuery,
                        metadata: { 
                            tool_calls: toolCalls,
                            tool_results: toolResults
                        }
                    });
                    if (messageError) {
                        console.error("Error saving assistant message:", messageError);
                    }
                    console.log('[INFO] Stream finished | text length:', text.length, '| tool calls:',steps.reduce((acc, s) => acc + (s.toolCalls?.length ?? 0), 0));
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