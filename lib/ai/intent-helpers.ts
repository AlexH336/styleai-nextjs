// import { BUDGET_RANGES } from "@/lib/scoring/config";
// import { COLOR_PALETTES } from "@/lib/mappings/color-mappings";
// import openai  from '@/lib/openai'; 
// import { ExtractedIntent, extractIntent } from "@/lib/ai/extract-intent";

// export interface ColorInput {
//     color: string;
//     context?: string;
// }

// export interface PaletteMapping {
//     color: string;
//     palette: string;
// }

// export interface ColorMappingResult {
//     colorPalettes: string[];
//     metadata: {
//         usedAI: boolean;
//         ambiguousCount: number;
//         unknownCount: number;
//     };
// }

// export interface ProcessedIntent extends Omit<ExtractedIntent, 'colors'> {
//     colorPalettes: string[];
//     budgetRange: 'budget' | 'moderate' | 'premium' | 'luxury';
//     maxPrice?: number;  // Preserve maxPrice for filter passing
//     metadata: {
//         usedAI: boolean;
//         ambiguousCount: number;
//         unknownCount: number;
//     };
// }

// export function inferBudgetRange(maxPrice?: number): 'budget' | 'moderate' | 'premium' | 'luxury' {
//     if (maxPrice === undefined || maxPrice === null || isNaN(maxPrice)) {
//         return 'moderate'; // default
//     }
//     if (maxPrice > BUDGET_RANGES.luxury.min) {
//         return 'luxury';
//     }
//     if (maxPrice <= BUDGET_RANGES.budget.max) {
//         return 'budget';
//     }
//     if (maxPrice <= BUDGET_RANGES.moderate.max) {
//         return 'moderate';
//     }
//     if (maxPrice <= BUDGET_RANGES.premium.max) {
//         return 'premium';
//     }
//     return 'moderate'; // fallback
// }

// export function mapColorsToPalettes(colors?: string[]): {
//     mappedPalettes: string[];
//     unknownColors: string[];
// } {
//     if (!colors || colors.length === 0) {
//         return { mappedPalettes: [], unknownColors: [] };
//     }
//     const paletteSet = new Set<string>();
//     const unknownColors: string[] = [];
//     colors.forEach((rawColor) => {
//         const colorKey = rawColor.trim().toLowerCase();
//         let foundMatch = false;
//     Object.entries(COLOR_PALETTES).forEach(([paletteName, paletteColors]) => {
//         if ((paletteColors as readonly string[]).includes(colorKey)) {
//             paletteSet.add(paletteName);
//             foundMatch = true;
//         }
//     });
//     if (!foundMatch) {
//         unknownColors.push(rawColor);
//     }
//     });
//     const mappedPalettes = Array.from(paletteSet);
//     return { mappedPalettes, unknownColors };
// }



// /**
//  * Extracts unique palette names from mapping results
//  */
// export function extractPalettesFromMappings(mappings: PaletteMapping[]): string[] {
//   const uniquePalettes = new Set(mappings.map(m => m.palette));
//   return Array.from(uniquePalettes);
// }

// export async function mapUnknownColorsWithAI(
//   items: ColorInput[]
// ): Promise<PaletteMapping[]> {
//   if (!items || items.length === 0) {
//     return [];
//   }

//   const paletteNames = Object.keys(COLOR_PALETTES);
// const systemMessage = `
//     You are a fashion color architect. Your goal is to map input items to the single most appropriate vibe-based color palette.
    
//     AVAILABLE PALETTES:
//     ${paletteNames.join(', ')}

//     RULES:
//     1.  Output valid JSON only. Format: { "mappings": [ { "color": "...", "palette": "..." } ] }
//     2.  Select EXACTLY ONE palette per item.
//     3.  Use the "context" (item type, occasion) to resolve overlaps:
//         - "Navy" + Casual/Summer -> "Ocean Blues"
//         - "Navy" + Formal/Winter -> "Midnight Sky"
//         - "Burgundy" + Leather/Edgy -> "Autumn Spice"
//         - "Burgundy" + Elegant/Silk -> "Deep Jewels"
//     4.  If no context is provided, choose the most versatile/dominant palette for that color.
//   `;

//     const userMessage = `Map these items: ${JSON.stringify(items)}`;
//     try {
//     const response = await openai.chat.completions.create({
//       model: 'gpt-4o-mini',
//       messages: [
//         {
//             role: 'system',
//             content: systemMessage
//         },
//         {
//             role: 'user',
//             content: userMessage
//         }
//       ],
//       temperature: 0.3,
//       max_tokens: 150,
//       response_format: { type: 'json_object' }
//     });
//     const content = response.choices[0]?.message?.content;
//     if (!content) return [];
//     const parsed = JSON.parse(content);
//     return parsed.mappings || [];
//     } catch (error) {
//         console.error("Error mapping unknown colors with AI:", error);
//         return [];
//     }
// }

// /**
//  * Builds natural language context string from intent for AI disambiguation.
//  * Takes first styleVibe + category + occasion + season.
//  */
// export function buildContextString(intent: ExtractedIntent): string {
//     const parts: string[] = [];

//     if (intent.styleVibes && intent.styleVibes.length > 0) {
//         parts.push(intent.styleVibes[0]);
//     }
//     if (intent.category) {
//         parts.push(intent.category);
//     }
//     if (intent.occasion) {
//         parts.push(intent.occasion);
//     }
//     if (intent.season) {
//         parts.push(intent.season);
//     }
    
//     return parts.join(' ');
// }

// export async function decideColorMappingStrategy(
//     colors: string[] | undefined,
//     intent: ExtractedIntent
// ): Promise<ColorMappingResult> {
//     if (!colors || colors.length === 0) {
//         return { colorPalettes: [], metadata: { usedAI: false, ambiguousCount: 0, unknownCount: 0 } };
//     }
//     const unambiguousPalettes: Set<string> = new Set<string>();
//     const ambiguousColors: string[] = [];
//     const unknownColors: string[] = [];
//     colors.forEach((color) => {
//         const colorKey = color.trim().toLowerCase();
//         const matchingPalettes: string[] = [];

//     Object.entries(COLOR_PALETTES).forEach(([paletteName, paletteColors]) => {
//         if ((paletteColors as readonly string[]).includes(colorKey) ) {
//             matchingPalettes.push(paletteName);
//         }
//     });
//     if (matchingPalettes.length === 0) {
//         unknownColors.push(color);
//     }
//     if (matchingPalettes.length === 1) {
//         unambiguousPalettes.add(matchingPalettes[0]);
//     }
//     if (matchingPalettes.length > 1) {
//         ambiguousColors.push(color);
//     }
//     if (unknownColors.length === 0) {
//         // All colors mapped successfully
//     }
// });
//     const aiColors = [...unknownColors, ...ambiguousColors];
//         if (aiColors.length === 0) {
//         const mappedPalettes = Array.from(unambiguousPalettes);
//         return {
//             colorPalettes: mappedPalettes,
//             metadata: {
//                 usedAI: false,
//                 ambiguousCount: ambiguousColors.length,
//                 unknownCount: unknownColors.length
//             }
//         };
//     }
//     const contextString = buildContextString(intent);
//     const aiColorInputs: ColorInput[] = aiColors.map((color) => ({
//         color,
//         context: contextString
//     }));
//     const aiMappings = await mapUnknownColorsWithAI(aiColorInputs);
//     const aiPalettes = extractPalettesFromMappings(aiMappings);
//     const finalPalettesSet = new Set<string>([...unambiguousPalettes, ...aiPalettes]);
//     const finalPalettes = Array.from(finalPalettesSet);
//     return {
//         colorPalettes: finalPalettes,
//         metadata: {
//             usedAI: aiColors.length > 0,
//             ambiguousCount: ambiguousColors.length,
//             unknownCount: unknownColors.length
//         }
//     };
// }

// /**
//  * Main orchestration function. Processes user query through all helpers.
//  * Merges query intent with user preferences, with query taking priority.
//  * 
//  * CRITICAL: maxPrice is ONLY used from extractedIntent (current user message).
//  * DB profile budget should NEVER populate maxPrice (to prevent cache bypass).
//  * DB profile budget_range should only be used for budgetRange soft-scoring fallback.
//  */
// export async function processUserIntent(
//     userQuery: string,
//     userPreferences?: Partial<ExtractedIntent>
// ): Promise<ProcessedIntent> {
//     let extractedIntent: ExtractedIntent;
//     try {
//         extractedIntent = await extractIntent(userQuery);
//     } catch (error) {
//         console.error("Error extracting intent:", error);
//         extractedIntent = {
//             intentType: 'general_chat'
//         };
//     }

//     const queryMaxPrice = extractedIntent.maxPrice;
//     const mergedIntent = {...userPreferences, ...extractedIntent};
    
//     mergedIntent.maxPrice = queryMaxPrice;

//     const colorResult = await decideColorMappingStrategy(
//         mergedIntent.colors,
//         mergedIntent
//     )

//     const budgetRange = inferBudgetRange(mergedIntent.maxPrice);

//     return {
//         ...mergedIntent,
//         colorPalettes: colorResult.colorPalettes,
//         budgetRange,
//         metadata: colorResult.metadata
//     }
// }

