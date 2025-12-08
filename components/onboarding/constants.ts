import { Star, ShoppingBag, Calendar, Clock, TrendingUp, User, Users, Heart, Zap, Sparkles, LucideIcon, Palette, DollarSign } from "lucide-react";

export const COLOR_PALETTES = [
  { name: "Monochrome", colors: ["#000000", "#4A4A4A", "#FFFFFF", "#E5E5E5"], keywords: "Black, White, Grey" },
  { name: "Earth Tones", colors: ["#8B4513", "#D2691E", "#DEB887", "#F5DEB3"], keywords: "Brown, Tan, Beige" },
  { name: "Ocean Blues", colors: ["#000080", "#4682B4", "#87CEEB", "#E0F6FF"], keywords: "Navy, Blue, Light Blue" },
  { name: "Forest Greens", colors: ["#006400", "#228B22", "#90EE90", "#F0FFF0"], keywords: "Dark Green, Green, Mint" },
  { name: "Warm Sunset", colors: ["#8B0000", "#FF6347", "#FFA500", "#FFD700"], keywords: "Red, Orange, Gold" },
  { name: "Cool Pastels", colors: ["#E6E6FA", "#FFB6C1", "#B0E0E6", "#F0E68C"], keywords: "Lavender, Pink, Sky Blue" },
  { name: "Deep Jewels", colors: ["#4B0082", "#8B008B", "#9370DB", "#E6E6FA"], keywords: "Purple, Violet, Lavender" },
  { name: "Desert Sand", colors: ["#C19A6B", "#EDC9AF", "#E3BC9A", "#FFF8DC"], keywords: "Tan, Sand, Cream" },
  { name: "Berry Burst", colors: ["#8B008B", "#FF1493", "#FF69B4", "#FFB6C1"], keywords: "Magenta, Pink, Rose" },
  { name: "Arctic Frost", colors: ["#4682B4", "#B0C4DE", "#E0FFFF", "#F0F8FF"], keywords: "Ice Blue, Silver, White" },
  { name: "Autumn Spice", colors: ["#8B4513", "#D2691E", "#CD853F", "#F4A460"], keywords: "Rust, Copper, Bronze" },
  { name: "Midnight Sky", colors: ["#191970", "#000080", "#4169E1", "#6495ED"], keywords: "Navy, Royal Blue, Sky" },
] as const;

export type OnboardingStep = 0 | 1 | 2 | 3 | 4 | 5;

export const AGE_OPTIONS = [
  { value: "18-24", label: "18-24", icon: User },
  { value: "25-34", label: "25-34", icon: Users },
  { value: "35-44", label: "35-44", icon: Calendar },
  { value: "45+", label: "45+", icon: Clock },
] as const;

export const STYLE_GOALS: Array<{ value: string; label: string; icon: LucideIcon }> = [
  { value: "refresh", label: "Refresh my wardrobe", icon: Zap },
  { value: "occasions", label: "Dress for special occasions", icon: Sparkles },
  { value: "confidence", label: "Build style confidence", icon: Heart },
  { value: "trends", label: "Stay on-trend", icon: TrendingUp },
] as const;

export const STYLE_VIBES: Array<{ value: string; label: string; icon: LucideIcon }> = [
  { value: "minimal", label: "Minimalist", icon: Heart },
  { value: "bold", label: "Bold", icon: Zap },
  { value: "casual", label: "Casual", icon: ShoppingBag },
  { value: "elegant", label: "Elegant", icon: Sparkles },
  { value: "edgy", label: "Edgy", icon: Star },
  { value: "vintage", label: "Vintage", icon: Clock },
  { value: "sporty", label: "Sporty", icon: TrendingUp },
  { value: "boho", label: "Bohemian", icon: Palette },
] as const;

export const BUDGET_OPTIONS: Array<{ value: string; label: string; desc: string; icon: LucideIcon }> = [
  { value: "budget", label: "Budget-conscious", desc: "Under $50 per item", icon: DollarSign },
  { value: "moderate", label: "Balanced", desc: "$50 - $150 per item", icon: TrendingUp },
  { value: "premium", label: "Quality focused", desc: "$150 - $300 per item", icon: Star },
  { value: "luxury", label: "Investment pieces", desc: "Over $300 per item", icon: Sparkles },
] as const;

export const STYLE_VIBES_VALUES = ["minimal", "bold", "casual", "elegant", "edgy", "vintage", "sporty", "boho"] as const;
export const STYLE_GOALS_VALUES = ["refresh", "occasions", "confidence", "trends"] as const;
export const GENDER_VALUES = ["men", "women", "all"] as const;
export const AGE_RANGE_VALUES = ["18-24", "25-34", "35-44", "45+"] as const;
export const COLOR_PALETTES_VALUES = ["Monochrome", "Earth Tones", "Ocean Blues", "Forest Greens", "Warm Sunset", "Cool Pastels", "Deep Jewels", "Desert Sand", "Berry Burst", "Arctic Frost", "Autumn Spice", "Midnight Sky"] as const;
export const BUDGET_RANGE_VALUES = ["budget", "moderate", "premium", "luxury"] as const;

export type BudgetRange = typeof BUDGET_RANGE_VALUES[number];
export type StyleVibe = typeof STYLE_VIBES_VALUES[number];
export type AgeRange = typeof AGE_RANGE_VALUES[number];
export type Gender = typeof GENDER_VALUES[number];
export type StyleGoal = typeof STYLE_GOALS_VALUES[number];
export type ColorPalette = typeof COLOR_PALETTES_VALUES[number];


export interface OnboardingData {
  gender: Gender;
  ageRange: AgeRange;
  styleGoals: StyleGoal[];
  styleVibes: StyleVibe[];
  colorPalettes: ColorPalette[];
  budgetRange: BudgetRange;
}

export type PartialOnboardingData = {
  gender?: Gender;
  ageRange?: AgeRange;
  styleGoals: StyleGoal[];
  styleVibes: string[];
  colorPalettes: string[];
  budgetRange: string;
};
