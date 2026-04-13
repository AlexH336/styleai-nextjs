import { Star, ShoppingBag, TrendingUp, Sparkles, Zap, LucideIcon, DollarSign, Briefcase } from "lucide-react";

export type OnboardingStep = 0 | 1 | 2;

export const LIFESTYLE_CATEGORIES: Array<{ value: string; label: string; desc: string; icon: LucideIcon }> = [
  { value: "everyday", label: "Everyday Casual", desc: "Relaxed, comfortable looks for daily life", icon: ShoppingBag },
  { value: "workwear", label: "Workwear", desc: "Professional and office-ready outfits", icon: Briefcase },
  { value: "occasions", label: "Special Occasions", desc: "Events, nights out, and celebrations", icon: Sparkles },
  { value: "activewear", label: "Activewear", desc: "Gym, sport, and athleisure styles", icon: Zap },
];

export const BUDGET_OPTIONS: Array<{ value: string; label: string; desc: string; icon: LucideIcon }> = [
  { value: "budget", label: "Budget-conscious", desc: "Under €50 per item", icon: DollarSign },
  { value: "moderate", label: "Balanced", desc: "€50 - €150 per item", icon: TrendingUp },
  { value: "premium", label: "Quality focused", desc: "€150 - €300 per item", icon: Star },
  { value: "luxury", label: "Investment pieces", desc: "Over €300 per item", icon: Sparkles },
] as const;

export const LIFESTYLE_CATEGORY_VALUES = ["everyday", "workwear", "occasions", "activewear"] as const;
export const GENDER_VALUES = ["men", "women", "all"] as const;
export const BUDGET_RANGE_VALUES = ["budget", "moderate", "premium", "luxury"] as const;

export type LifestyleCategory = typeof LIFESTYLE_CATEGORY_VALUES[number];
export type BudgetRange = typeof BUDGET_RANGE_VALUES[number];
export type Gender = typeof GENDER_VALUES[number];

export interface OnboardingData {
  gender: Gender;
  lifestyleCategory: LifestyleCategory;
  budgetRange: BudgetRange;
}

export type PartialOnboardingData = {
  gender?: Gender;
  lifestyleCategory?: string;
  budgetRange: string;
};
