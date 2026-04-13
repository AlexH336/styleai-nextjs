import { generateEmbedding } from "../ai/embedding";
import { cosineSimilarity } from "../ai/similarity";
import { SCORING_WEIGHTS, LIFESTYLE_KEYWORDS } from './config';

interface Product {
    product_id: string;
    title: string;
    price: string;
    extracted_price?: number;
    currency: string;
    link: string;
    image: string;
    merchant: string;
    rating?: number;
    reviews?: number;
    shipping?: string;
    title_embedding?: number[];
}

interface UserPreferences {
    lifestyle_category?: string;
    budget_range: 'budget' | 'moderate' | 'premium' | 'luxury';
    preferred_merchants?: string[];
    preference_embeddings?: number[][];
    learned_embedding?: number[];
}

interface ScoredProduct extends Product {
    score: number;
    scoreBreakdown: {
        lifestyle: number;
        rating: number;
        merchant: number;
        title_embedding: number;
    };
}

export async function scoreProducts(
    products: Product[],
    userPrefs: UserPreferences,
    query?: string
): Promise<ScoredProduct[]> {

    let queryEmbedding: number[] | null = null;
    if (query) {
        queryEmbedding = await generateEmbedding(query);
    }

    const scored = products.map(product => {
        let score = 0;
        const scoreBreakdown = {
            lifestyle: 0,
            rating: 0,
            merchant: 0,
            title_embedding: 0,
        };

        // Lifestyle keyword match
        if (userPrefs.lifestyle_category) {
            const keywords = LIFESTYLE_KEYWORDS[userPrefs.lifestyle_category] ?? [];
            const titleLower = product.title.toLowerCase();
            if (keywords.some(kw => titleLower.includes(kw))) {
                score += SCORING_WEIGHTS.LIFESTYLE_MATCH;
                scoreBreakdown.lifestyle += SCORING_WEIGHTS.LIFESTYLE_MATCH;
            }
        }

        // Rating
        if (product.rating) {
            if (product.rating >= 4.5) {
                score += SCORING_WEIGHTS.RATING_HIGH;
                scoreBreakdown.rating += SCORING_WEIGHTS.RATING_HIGH;
            } else if (product.rating >= 4.0) {
                score += SCORING_WEIGHTS.RATING_MEDIUM;
                scoreBreakdown.rating += SCORING_WEIGHTS.RATING_MEDIUM;
            }
        }

        // Preferred merchant
        if (userPrefs.preferred_merchants?.length) {
            const merchantName = product.merchant.toLowerCase();
            const isPreferred = userPrefs.preferred_merchants.some(pref =>
                merchantName.includes(pref.toLowerCase())
            );
            if (isPreferred) {
                score += SCORING_WEIGHTS.PREFERRED_MERCHANT;
                scoreBreakdown.merchant += SCORING_WEIGHTS.PREFERRED_MERCHANT;
            }
        }

        // Semantic scoring — query embedding → learned embedding → MAX preference vectors
        if (product.title_embedding) {
            let semanticScore = 0;
            if (queryEmbedding) {
                semanticScore = cosineSimilarity(product.title_embedding, queryEmbedding) * SCORING_WEIGHTS.SEMANTIC_MATCH;
            } else if (userPrefs.learned_embedding) {
                semanticScore = cosineSimilarity(product.title_embedding, userPrefs.learned_embedding) * SCORING_WEIGHTS.SEMANTIC_MATCH;
            } else if (userPrefs.preference_embeddings?.length) {
                const maxSimilarity = Math.max(
                    ...userPrefs.preference_embeddings.map(pref =>
                        cosineSimilarity(product.title_embedding!, pref)
                    )
                );
                semanticScore = maxSimilarity * SCORING_WEIGHTS.SEMANTIC_MATCH;
            }
            score += semanticScore;
            scoreBreakdown.title_embedding += semanticScore;
        }

        return { ...product, score, scoreBreakdown };
    });

    return scored.sort((a, b) => b.score - a.score);
}
