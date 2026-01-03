/**
 * Style Vibe Mappings
 * 
 * Maps user's style preferences to keywords that might appear
 * in product titles/descriptions.
 * 
 * Usage:
 * - User selects "minimal" in onboarding
 * - Product title: "Classic Structured Blazer"
 * - STYLE_KEYWORDS['minimal'].includes('classic') → TRUE ✅
 * - Award points for style match!
 */

export const STYLE_KEYWORDS = {
  minimal: [
    'minimal',
    'minimalist',
    'simple',
    'classic',
    'clean',
    'basic',
    'essential',
    'timeless',
    'understated',
    'sleek',
    'streamlined',
    'refined'
  ],

  bold: [
    'bold',
    'statement',
    'graphic',
    'print',
    'pattern',
    'oversized',
    'dramatic',
    'striking',
    'eye-catching',
    'vibrant',
    'standout'
  ],

  casual: [
    'casual',
    'relaxed',
    'comfortable',
    'everyday',
    'laid-back',
    'easy',
    'lounge',
    'cozy',
    'chill',
    'effortless'
  ],

  elegant: [
    'elegant',
    'sophisticated',
    'chic',
    'polished',
    'refined',
    'tailored',
    'structured',
    'formal',
    'classy',
    'graceful',
    'luxe'
  ],

  edgy: [
    'edgy',
    'leather',
    'studded',
    'distressed',
    'ripped',
    'grunge',
    'punk',
    'moto',
    'rock',
    'rebel',
    'urban'
  ],

  vintage: [
    'vintage',
    'retro',
    'classic',
    'throwback',
    'nostalgic',
    'heritage',
    'timeless',
    'inspired',
    'revival',
    'old-school'
  ],

  sporty: [
    'sporty',
    'athletic',
    'active',
    'performance',
    'sport',
    'gym',
    'workout',
    'training',
    'track',
    'jogger',
    'tech'
  ],

  boho: [
    'boho',
    'bohemian',
    'flowy',
    'peasant',
    'embroidered',
    'fringe',
    'crochet',
    'festival',
    'hippie',
    'free-spirited',
    'earthy'
  ]
} as const;

/**
 * All unique style keywords across all vibes
 * Used for extracting style hints from product titles
 */
export const ALL_STYLE_KEYWORDS = Array.from(
  new Set(
    Object.values(STYLE_KEYWORDS).flat()
  )
).sort();

/**
 * Helper: Extract style keywords from product title
 * 
 * @example
 * extractStyleKeywords("Bold Graphic Tee") → ['bold', 'graphic']
 * extractStyleKeywords("Classic Minimal Blazer") → ['classic', 'minimal']
 */
export function extractStyleKeywords(title: string): string[] {
  const titleLower = title.toLowerCase();
  return ALL_STYLE_KEYWORDS.filter(keyword => titleLower.includes(keyword));
}

/**
 * Helper: Check if product matches any of user's style vibes
 * 
 * @example
 * matchesStyleVibes(['minimal'], "Classic Black Blazer") → true
 * matchesStyleVibes(['bold'], "Simple White Tee") → false
 */
export function matchesStyleVibes(
  userVibes: string[],
  productTitle: string
): boolean {
  const productKeywords = extractStyleKeywords(productTitle);
  
  return userVibes.some(vibe => {
    const vibeKeywords = STYLE_KEYWORDS[vibe as keyof typeof STYLE_KEYWORDS];
    if (!vibeKeywords) return false;
    
    return productKeywords.some(keyword => (vibeKeywords as readonly string[]).includes(keyword));
  });
}
