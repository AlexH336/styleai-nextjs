import { generateEmbedding } from "../ai/embedding";
import { cosineSimilarity } from "../ai/similarity";
import { matchesColorPalettes } from "../mappings/color-mappings";
import { matchesStyleVibes } from "../mappings/style-mappings";
import { SCORING_WEIGHTS, BUDGET_RANGES } from './config';

interface Product {
    product_id: string;
    title: string;
    price: string;     // "$24.99" from SerpAPI (for display)
    extracted_price?: number;  // 24.99 - numeric value (for logic)
    currency: string;  // "USD"
    link: string;      // Product URL
    image: string;     // Thumbnail URL
    merchant: string;
    rating?: number;
    reviews?: number;
    shipping?: string; // "Free shipping" or "$5.99"
    title_embedding?: number[];  // Vector embedding for semantic search
}

interface UserPreferences {
    color_palettes: string[];
    style_vibes: string[]; 
    budget_range: 'budget' | 'moderate' | 'premium' | 'luxury';
    preferred_merchants?: string[]; 
    preference_embedding?: number[]; 
    onboarding_status?: 'completed' | 'skipped' | 'not_started';
}

interface ScoredProduct extends Product {
  score: number;
  scoreBreakdown: {
    color: number;
    style: number;
    budget: number;
    rating: number;
    merchant: number;
    title_embedding: number;
  };
}

export async function scoreProducts(
    products: Product[],
    userPrefs: UserPreferences,
    query?: string,
    maxPrice?: number
): Promise<ScoredProduct[]> {

    let semanticEmbedding: number[] | null = null;

    if (query) {
        semanticEmbedding = await generateEmbedding(query);
    } else if (userPrefs.preference_embedding) {
        semanticEmbedding = userPrefs.preference_embedding; // Use precomputed user preferences embedding if available from DB
    } else if (userPrefs.onboarding_status === 'completed') {
        const profileText = createUserProfileText(userPrefs);
        semanticEmbedding = await generateEmbedding(profileText);
    }


    const scored = products.map(product => {
        let score = 0;
        const scoreBreakdown = {
            color: 0,
            style: 0,
            budget: 0,
            rating: 0,
            merchant: 0,
            title_embedding: 0,
        };
        // Use extracted_price from SerpAPI (already numeric) with fallback to parsing
        const priceNum = product.extracted_price ?? parseFloat(product.price.replace(/[$,]/g, ''));
        
        // calculating each scoring 
        // color match
        if (matchesColorPalettes(userPrefs.color_palettes, product.title)) {
            score += SCORING_WEIGHTS.COLOR_MATCH;
            scoreBreakdown.color += SCORING_WEIGHTS.COLOR_MATCH;
        }
        if (matchesStyleVibes(userPrefs.style_vibes, product.title)) {
            score += SCORING_WEIGHTS.STYLE_VIBES_MATCH;
            scoreBreakdown.style += SCORING_WEIGHTS.STYLE_VIBES_MATCH;
        }
        // budget match
        const budget = maxPrice ? maxPrice : BUDGET_RANGES[userPrefs.budget_range].max;
        if ( !isNaN(priceNum) && priceNum <= budget) {
            score += SCORING_WEIGHTS.BUDGET_EXACT_MATCH;
            scoreBreakdown.budget += SCORING_WEIGHTS.BUDGET_EXACT_MATCH;
        }
        // rating
        if (product.rating) {
            if (product.rating >= 4.5) {
                score += SCORING_WEIGHTS.RATING_HIGH;
                scoreBreakdown.rating += SCORING_WEIGHTS.RATING_HIGH;
            } else if (product.rating >= 4.0) {
                score += SCORING_WEIGHTS.RATING_MEDIUM;
                scoreBreakdown.rating += SCORING_WEIGHTS.RATING_MEDIUM;
            }
        }
        // preferred merchant
        if (userPrefs.preferred_merchants) {
            const merchantName = product.merchant.toLowerCase();
            const isPreferred = userPrefs.preferred_merchants.some(pref => 
                merchantName.includes(pref.toLowerCase())
            );
            if (isPreferred) {
                score += SCORING_WEIGHTS.PREFERRED_MERCHANT;
                scoreBreakdown.merchant += SCORING_WEIGHTS.PREFERRED_MERCHANT;
            }
        }
        if (product.title_embedding && semanticEmbedding) {
            const similarity = cosineSimilarity(product.title_embedding, semanticEmbedding);
            const semanticScore = similarity * SCORING_WEIGHTS.SEMANTIC_MATCH;
            score += semanticScore;
            scoreBreakdown.title_embedding += semanticScore;
        }
        return {...product, score, scoreBreakdown};
    });
    return scored.sort((a, b) => b.score - a.score);
}

function createUserProfileText(userPrefs: UserPreferences): string {
    return `Colors: ${userPrefs.color_palettes.length > 0 ? userPrefs.color_palettes.join(', ') : 'none'}. Styles: ${userPrefs.style_vibes.length > 0 ? userPrefs.style_vibes.join(', ') : 'none'}`;
}