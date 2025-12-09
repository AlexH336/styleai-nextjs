'use server';

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import z from "zod";
import { AGE_RANGE_VALUES, BUDGET_RANGE_VALUES, COLOR_PALETTES_VALUES, GENDER_VALUES, OnboardingData, STYLE_GOALS_VALUES, STYLE_VIBES_VALUES } from "@/components/onboarding/constants";

export async function onboardingUpdateData(
    data: OnboardingData
) {

    const schema = z.object({
        gender: z.enum(GENDER_VALUES),
        ageRange: z.enum(AGE_RANGE_VALUES),
        styleGoals: z.enum(STYLE_GOALS_VALUES).array(),
        styleVibes: z.enum(STYLE_VIBES_VALUES).array(),
        colorPalettes: z.enum(COLOR_PALETTES_VALUES).array(),
        budgetRange: z.enum(BUDGET_RANGE_VALUES)
    });

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Not authenticated" };
    }
    let validatedData;
    try {
        validatedData = schema.parse(data);
    } catch (err) {
        console.error("Validation error:", err);
        return { success: false, error: "Invalid data format" };
    }
    const { error } = await supabase
    .from('users')
    .update({
        gender: validatedData.gender,
        age_range: validatedData.ageRange,
        style_goals: validatedData.styleGoals,
        style_vibes: validatedData.styleVibes,
        color_palettes: validatedData.colorPalettes,
        budget_range: validatedData.budgetRange,
        onboarding_status: 'completed',
        onboarding_completed_at: new Date().toISOString()
    })
    .eq('id', user.id);

    if (error) {
        console.error("Error updating onboarding data:", error);
        return { success: false, error: error.message };
    }
    
    redirect('/chat');
}

export async function onboardingSkip() {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, error: "Not authenticated" };
    }
    const { error } = await supabase
    .from('users')
    .update({
        onboarding_status: 'skipped',
    })
    .eq('id', user.id);
    if (error) {
        console.error("Error skipping onboarding:", error);
        return { success: false, error: error.message };
    }
    
    redirect('/chat');
}