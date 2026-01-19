import { BUDGET_RANGES } from "@/lib/scoring/config";
import { COLOR_PALETTES } from "@/lib/mappings/color-mappings";
import openai  from '@/lib/openai'; 
import { ExtractedIntent } from "./extract-intent";
import test from "node:test";

interface ColorInput {
    color: string;
    context?: string;
}

interface PaletteMapping {
    color: string;
    palette: string;
}

interface ContextString {
    intentString: string;
}

interface ColorMappingResult {
    palettes: string[];
    metadata: {
        usedAI: boolean;
        ambiguousCount: number;
        unknownCount: number;
    };
}

export function inferBudgetRange(maxPrice?: number): 'budget' | 'moderate' | 'premium' | 'luxury' {
    if (maxPrice === undefined || maxPrice === null || isNaN(maxPrice)) {
        return 'moderate'; // default
    }
    if (maxPrice > BUDGET_RANGES.luxury.min) {
        return 'luxury';
    }
    if (maxPrice <= BUDGET_RANGES.budget.max) {
        return 'budget';
    }
    if (maxPrice <= BUDGET_RANGES.moderate.max) {
        return 'moderate';
    }
    if (maxPrice <= BUDGET_RANGES.premium.max) {
        return 'premium';
    }
    return 'moderate'; // fallback
}

export function mapColorsToPalettes(colors?: string[]): {
    mappedPalettes: string[];
    unknownColors: string[];
} {
    if (!colors || colors.length === 0) {
        return { mappedPalettes: [], unknownColors: [] };
    }
    const paletteSet = new Set<string>();
    const unknownColors: string[] = [];
    colors.forEach((rawColor) => {
        const colorKey = rawColor.trim().toLowerCase();
        let foundMatch = false;
    Object.entries(COLOR_PALETTES).forEach(([paletteName, paletteColors]) => {
        if ((paletteColors as readonly string[]).includes(colorKey)) {
            paletteSet.add(paletteName);
            foundMatch = true;
        }
    });
    if (!foundMatch) {
        unknownColors.push(rawColor);
    }
    });
    const mappedPalettes = Array.from(paletteSet);
    return { mappedPalettes, unknownColors };
}



/**
 * Extracts unique palette names from mapping results
 */
export function extractPalettesFromMappings(mappings: PaletteMapping[]): string[] {
  const uniquePalettes = new Set(mappings.map(m => m.palette));
  return Array.from(uniquePalettes);
}

export async function mapUnknownColorsWithAI(
  items: ColorInput[]
): Promise<PaletteMapping[]> {
  if (!items || items.length === 0) {
    return [];
  }

  const paletteNames = Object.keys(COLOR_PALETTES);
const systemMessage = `
    You are a fashion color architect. Your goal is to map input items to the single most appropriate vibe-based color palette.
    
    AVAILABLE PALETTES:
    ${paletteNames.join(', ')}

    RULES:
    1.  Output valid JSON only. Format: { "mappings": [ { "color": "...", "palette": "..." } ] }
    2.  Select EXACTLY ONE palette per item.
    3.  Use the "context" (item type, occasion) to resolve overlaps:
        - "Navy" + Casual/Summer -> "Ocean Blues"
        - "Navy" + Formal/Winter -> "Midnight Sky"
        - "Burgundy" + Leather/Edgy -> "Autumn Spice"
        - "Burgundy" + Elegant/Silk -> "Deep Jewels"
    4.  If no context is provided, choose the most versatile/dominant palette for that color.
  `;

    const userMessage = `Map these items: ${JSON.stringify(items)}`;
    try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
            role: 'system',
            content: systemMessage
        },
        {
            role: 'user',
            content: userMessage
        }
      ],
      temperature: 0.3,
      max_tokens: 150,
      response_format: { type: 'json_object' }
    });
    const content = response.choices[0]?.message?.content;
    if (!content) return [];
    const parsed = JSON.parse(content);
    return parsed.mappings || [];
    } catch (error) {
        console.error("Error mapping unknown colors with AI:", error);
        return [];
    }
}

export async function buildContextString(intent: ExtractedIntent): Promise<ContextString> {
    const parts: string[] = [];

    if (intent.styleVibes && intent.styleVibes.length > 0) {
        parts.push(`${intent.styleVibes[0]}`);
    }
    if (intent.category && intent.category.length > 0) {
        parts.push(`${intent.category}`);
    }
    if (intent.occasion && intent.occasion.length > 0) {
        parts.push(`${intent.occasion}`);
    }
    if (intent.season && intent.season.length > 0) {
        parts.push(`${intent.season}`);
    }
    if (parts.length === 0) {
        return { intentString: '' };
    }
    return { intentString: parts.join(' ') };
}

export async function decideColorMappingStrategy(
    colors: string[] | undefined,
    intent: ExtractedIntent
): Promise<ColorMappingResult> {
    if (!colors || colors.length === 0) {
        console.log("No colors provided for mapping.");
        return { palettes: [], metadata: { usedAI: false, ambiguousCount: 0, unknownCount: 0 } };
    }
    const unambiguousPalettes: Set<string> = new Set<string>();
    const ambiguousColors: string[] = [];
    const unknownColors: string[] = [];
    colors.forEach((color) => {
        const colorKey = color.trim().toLowerCase();
        const matchingPalettes: string[] = [];
        let matchCount = 0;
    Object.entries(COLOR_PALETTES).forEach(([paletteName, paletteColors]) => {
        if ((paletteColors as readonly string[]).includes(colorKey) ) {
            matchingPalettes.push(paletteName);
            matchCount++;
        }
    });
    if (matchingPalettes.length === 0) {
        unknownColors.push(color);
    }
    if (matchingPalettes.length === 1) {
        unambiguousPalettes.add(matchingPalettes[0]);
    }
    if (matchingPalettes.length > 1) {
        console.log(`Color "${color}" maps to multiple palettes, will use AI for disambiguation.`);
        ambiguousColors.push(color);
    }
    if (unknownColors.length === 0) {
        console.log("All colors mapped via direct lookup:", Array.from(unambiguousPalettes));
    }
});
    const aiColors = [...unknownColors, ...ambiguousColors];
        if (aiColors.length === 0) {
        const mappedPalettes = Array.from(unambiguousPalettes);
        console.log("Final mapped palettes (no AI needed):", mappedPalettes);
        return {
            palettes: mappedPalettes,
            metadata: {
                usedAI: false,
                ambiguousCount: ambiguousColors.length,
                unknownCount: unknownColors.length
            }
        };
    }
    const contextString = await buildContextString(intent);
    const aiColorInputs: ColorInput[] = aiColors.map((color) => ({
        color,
        context: contextString.intentString
    }));
    const aiMappings = await mapUnknownColorsWithAI(aiColorInputs);
    const aiPalettes = extractPalettesFromMappings(aiMappings);
    const finalPalettesSet = new Set<string>([...unambiguousPalettes, ...aiPalettes]);
    const finalPalettes = Array.from(finalPalettesSet);
    console.log("Final mapped palettes after AI processing:", finalPalettes);
    return {
        palettes: finalPalettes,
        metadata: {
            usedAI: aiColors.length > 0,
            ambiguousCount: ambiguousColors.length,
            unknownCount: unknownColors.length
        }
    };
}