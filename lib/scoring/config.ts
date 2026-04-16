
export const SCORING_WEIGHTS = {
    LIFESTYLE_MATCH: 2,
    RATING_HIGH: 1.5,
    RATING_MEDIUM: 0.5,
    PREFERRED_MERCHANT: 0.5,
    SEMANTIC_MATCH: 8,
};

// Derived from SCORING_WEIGHTS — update here automatically if weights change.
// LIFESTYLE_MATCH + RATING_HIGH + PREFERRED_MERCHANT + SEMANTIC_MATCH (semantic max = weight × 1.0)
export const MAX_RAW_SCORE =
    SCORING_WEIGHTS.LIFESTYLE_MATCH +
    SCORING_WEIGHTS.RATING_HIGH +
    SCORING_WEIGHTS.PREFERRED_MERCHANT +
    SCORING_WEIGHTS.SEMANTIC_MATCH;

export const BUDGET_RANGES = {
    budget: { min: 0, max: 50 },
    moderate: { min: 50, max: 150 },
    premium: { min: 150, max: 300 },
    luxury: { min: 300, max: Infinity }
};

export const BUDGET_TOLERANCE = 0.1;

export const LIFESTYLE_KEYWORDS: Record<string, string[]> = {
    everyday: ['casual', 'everyday', 'basic', 'relaxed', 'comfort', 'jeans', 't-shirt', 'tee', 'hoodie', 'sneakers'],
    workwear: ['office', 'work', 'professional', 'business', 'blazer', 'trousers', 'shirt', 'formal', 'smart', 'suit'],
    occasions: ['evening', 'party', 'wedding', 'cocktail', 'formal', 'dress', 'gown', 'occasion', 'event', 'heels'],
    activewear: ['sport', 'gym', 'athletic', 'running', 'training', 'yoga', 'leggings', 'activewear', 'performance', 'workout'],
};
