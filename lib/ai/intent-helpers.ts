import { BUDGET_RANGES } from "@/lib/scoring/config";
import { COLOR_PALETTES } from "@/lib/mappings/color-mappings";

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

