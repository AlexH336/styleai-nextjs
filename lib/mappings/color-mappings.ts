/**
 * Color Palette Mappings
 * 
 * Maps user's chosen color palettes to actual color keywords
 * that might appear in product titles.
 * 
 * Usage:
 * - User selects "Monochrome" in onboarding
 * - Product title: "Classic Black Turtleneck"
 * - extractColors(title) → ['black']
 * - COLOR_PALETTES['Monochrome'].includes('black') → TRUE ✅
 * - Award points for color match!
 */

export const COLOR_PALETTES = {
  Monochrome: [
    'black',
    'white',
    'gray',
    'grey',
    'charcoal',
    'slate',
    'ivory',
    'cream',
    'off-white',
    'silver'
  ],

  'Earth Tones': [
    'brown',
    'tan',
    'beige',
    'olive',
    'khaki',
    'camel',
    'taupe',
    'sand',
    'terracotta',
    'rust',
    'clay'
  ],

  'Ocean Blues': [
    'blue',
    'navy',
    'teal',
    'aqua',
    'turquoise',
    'cobalt',
    'cerulean',
    'sapphire',
    'denim',
    'indigo'
  ],

  'Forest Greens': [
    'green',
    'olive',
    'emerald',
    'forest',
    'sage',
    'mint',
    'lime',
    'jade',
    'moss',
    'hunter'
  ],

  'Warm Sunset': [
    'orange',
    'coral',
    'peach',
    'apricot',
    'salmon',
    'tangerine',
    'amber',
    'gold',
    'yellow',
    'mustard'
  ],

  'Cool Pastels': [
    'pastel',
    'lavender',
    'lilac',
    'powder',
    'baby blue',
    'baby pink',
    'mint',
    'blush',
    'rose',
    'periwinkle',
    'sky'
  ],

  'Deep Jewels': [
    'ruby',
    'emerald',
    'sapphire',
    'amethyst',
    'burgundy',
    'wine',
    'plum',
    'royal',
    'jewel',
    'garnet',
    'topaz'
  ],

  'Desert Sand': [
    'sand',
    'beige',
    'camel',
    'nude',
    'wheat',
    'linen',
    'oatmeal',
    'biscuit',
    'stone',
    'pebble'
  ],

  'Berry Burst': [
    'berry',
    'pink',
    'magenta',
    'fuchsia',
    'raspberry',
    'cherry',
    'rose',
    'blush',
    'cranberry',
    'strawberry'
  ],

  'Arctic Frost': [
    'white',
    'silver',
    'platinum',
    'ice',
    'frost',
    'pearl',
    'snow',
    'crystal',
    'metallic',
    'chrome'
  ],

  'Autumn Spice': [
    'rust',
    'cinnamon',
    'pumpkin',
    'maroon',
    'burgundy',
    'copper',
    'brick',
    'mahogany',
    'chestnut',
    'burnt'
  ],

  'Midnight Sky': [
    'midnight',
    'navy',
    'black',
    'charcoal',
    'dark',
    'onyx',
    'obsidian',
    'graphite',
    'jet',
    'carbon'
  ]
} as const;

/**
 * All unique colors mentioned across all palettes
 * Used for extracting colors from product titles
 */
export const ALL_COLORS = Array.from(
  new Set(
    Object.values(COLOR_PALETTES).flat()
  )
).sort();

/**
 * Helper: Extract colors from product title
 * 
 * @example
 * extractColors("Navy Blue Striped Shirt") → ['navy', 'blue']
 * extractColors("Classic Black Turtleneck") → ['black']
 */
export function extractColors(title: string): string[] {
  const titleLower = title.toLowerCase();
  return ALL_COLORS.filter(color => titleLower.includes(color));
}

/**
 * Helper: Check if product matches any of user's color palettes
 * 
 * @example
 * matchesColorPalettes(['Monochrome'], "Black Dress") → true
 * matchesColorPalettes(['Ocean Blues'], "Red Shirt") → false
 */
export function matchesColorPalettes(
  userPalettes: string[],
  productTitle: string
): boolean {
  const productColors = extractColors(productTitle);
  
  return userPalettes.some(palette => {
    const paletteColors = COLOR_PALETTES[palette as keyof typeof COLOR_PALETTES];
    if (!paletteColors) return false;
    
    return productColors.some(color => (paletteColors as readonly string[]).includes(color));
  });
}
