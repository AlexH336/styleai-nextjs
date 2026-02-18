
export const SCORING_WEIGHTS = {
    COLOR_MATCH: 2.5,
    STYLE_VIBES_MATCH: 3,
    BUDGET_EXACT_MATCH: 1.5,
    BUDGET_BELOW: 0.5,
    RATING_HIGH: 1,
    RATING_MEDIUM: 0.25,
    PREFERRED_MERCHANT: 0.5,
    SEMANTIC_MATCH: 5.5, 
};

export const BUDGET_RANGES = {
    budget: { min: 0, max: 50 },
    moderate: { min: 50, max: 150 },
    premium: { min: 150, max: 300 },
    luxury: { min: 300, max: Infinity }
};


// 10% tolerance when matching budget ranges idea for V2
export const BUDGET_TOLERANCE = 0.1;