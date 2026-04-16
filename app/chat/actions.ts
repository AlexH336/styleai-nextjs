"use server"
import { generateConversationTitle } from '@/lib/ai/chat-processor';
import { createClient } from '@/utils/supabase/server';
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

            updatedVector = embedding_data.learned_embedding.map((val: number, i: number) =>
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
