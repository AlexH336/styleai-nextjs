import { generateEmbedding } from "../ai/embedding";
import { cosineSimilarity } from "../ai/similarity";
import { matchesColorPalettes } from "../mappings/color-mappings";
import { matchesStyleVibes } from "../mappings/style-mappings";
import { SCORING_WEIGHTS, BUDGET_RANGES } from './config';

interface Product {
    product_id: string;
    title: string;
    price: string;     // "$24.99" from SerpAPI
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
    color_palettes: string[]; // e.g. ['warm', 'neutral']
    style_vibes: string[];    // e.g. ['minimal', 'boho']
    budget_range: 'budget' | 'moderate' | 'premium' | 'luxury';
    preferred_merchants?: string[]; // e.g. ['Nike', 'Adidas']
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
    userPrefs: UserPreferences
): Promise<ScoredProduct[]> {

    const profileText = createUserProfileText(userPrefs);
    const userProfileEmbedding = await generateEmbedding(profileText);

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
        //clean and parse to float
        const priceNum = parseFloat(product.price.replace(/[^0-9.]/g, ''));
        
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
        const budget = BUDGET_RANGES[userPrefs.budget_range];
        if (priceNum >= budget.min && priceNum <= budget.max) {
            score += SCORING_WEIGHTS.BUDGET_EXACT_MATCH;
            scoreBreakdown.budget += SCORING_WEIGHTS.BUDGET_EXACT_MATCH;
        } else if (priceNum < budget.min) {
            score += SCORING_WEIGHTS.BUDGET_BELOW;
            scoreBreakdown.budget += SCORING_WEIGHTS.BUDGET_BELOW;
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
        if (product.title_embedding && userProfileEmbedding) {
            const similarity = cosineSimilarity(product.title_embedding, userProfileEmbedding);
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