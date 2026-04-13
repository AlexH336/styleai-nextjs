'use server';

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import z from "zod";
import { BUDGET_RANGE_VALUES, GENDER_VALUES, LIFESTYLE_CATEGORY_VALUES, OnboardingData } from "@/components/onboarding/constants";

export async function onboardingUpdateData(
    data: OnboardingData
) {

const schema = z.object({
    gender: z.enum(GENDER_VALUES),
    lifestyleCategory: z.enum(LIFESTYLE_CATEGORY_VALUES),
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
        lifestyle_category: validatedData.lifestyleCategory,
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