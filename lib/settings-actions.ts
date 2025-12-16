"use server";
import { createClient } from "@/utils/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AGE_RANGE_VALUES, BUDGET_RANGE_VALUES, COLOR_PALETTES_VALUES, GENDER_VALUES, STYLE_GOALS_VALUES, STYLE_VIBES_VALUES } from "@/components/onboarding/constants";


const nameSchema = z.string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(30, "Name must be less than 30 characters")
  .regex(/^[a-zA-Z0-9_ ]+$/, "Only letters, numbers, spaces, and underscores allowed");


const preferencesSchema = z.object({
    gender: z.enum(GENDER_VALUES),
    ageRange: z.enum(AGE_RANGE_VALUES),
    styleGoals: z.enum(STYLE_GOALS_VALUES).array(),
    styleVibes: z.enum(STYLE_VIBES_VALUES).array(),
    colorPalettes: z.enum(COLOR_PALETTES_VALUES).array(),
    budgetRange: z.enum(BUDGET_RANGE_VALUES)
});

export async function updateUsername(name: string) {
    const result = nameSchema.safeParse(name);
    if (!result.success) {
        return { success: false, error: result.error.issues[0].message };
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        return { success: false, error: "Not authenticated" };
    }

    const { error } = await supabase
    .from('users')
    .update({
        full_name: result.data,
    })
    .eq('id', user.id);

    if (error) {
        console.error("Error updating username:", error);
        return { success: false, error: error.message };
    }
    revalidatePath('/chat');
    return { success: true };
}

export async function updatePassword(currentPassword: string, newPassword: string) {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return { success: false, error: "Not authenticated" };
    }

    const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
    });
    if (updateError) {
        console.error("Error updating password:", updateError);
        return { success: false, error: updateError.message };
    }
    revalidatePath('/chat');
    return { success: true };
}

export async function updateEmail(currentPassword: string, newEmail: string) {
        const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return { success: false, error: "Not authenticated" };
    }

    const { error: updateError } = await supabase.auth.updateUser({
        email: newEmail,
    });
    if (updateError) {
        console.error("Error updating email:", updateError);
        return { success: false, error: updateError.message };
    }
    revalidatePath('/chat');
    return { success: true };
}

export async function updatePreferences(preferences: {
    styleGoals: string[];
    styleVibes: string[];
    colorPalettes: string[];
    budgetRange: string;
    gender: string;
    ageRange: string;
}) {
    const result = preferencesSchema.safeParse(preferences);
    if (!result.success) {
        return { success: false, error: result.error.issues[0].message };
    }
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return { success: false, error: "Not authenticated" };
    }
    const { error } = await supabase
    .from('users')
    .update({
        style_goals: result.data.styleGoals,
        style_vibes: result.data.styleVibes,
        color_palettes: result.data.colorPalettes,
        budget_range: result.data.budgetRange,
        gender: result.data.gender,
        age_range: result.data.ageRange,
    })
    .eq('id', user.id);
    if (error) {
        console.error("Error updating preferences:", error);
        return { success: false, error: error.message };
    }
    revalidatePath('/chat');
    return { success: true };
}

export async function deleteAccount(confirmation: string) {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return { success: false, error: "Not authenticated" };
    }
    if (confirmation !== "DELETE") {
        return { success: false, error: "Confirmation text does not match" };
    }
    const { error } = await supabase
    .from('users')
    .update({
        deleted_at: new Date().toISOString(),
    })
    .eq('id', user.id);
    if (error) {
        console.error("Error deleting account:", error);
        return { success: false, error: error.message };
    }
    const { error: authSignOutError } = await supabase.auth.signOut();
    if (authSignOutError) {
        console.error("Error signing out after account deletion:", authSignOutError);
        return { success: false, error: authSignOutError.message };
    }
    redirect('/');
    return { success: true };
}

export async function updateAvatar(file: File, ) {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return { success: false, error: "Not authenticated" };
    }
    if (file.size > 3 * 1024 * 1024) { // 3MB limit
        return { success: false, error: "File size exceeds 3MB limit" };
    }
    try {
        const {data: userData, error: userDataError} = await supabase
        .from('users')
        .select('avatar_url')
        .eq('id', user.id)
        .single();
        if (userDataError) {
            console.error("Error fetching user data:", userDataError);
            return { success: false, error: userDataError.message };
        }
        if (userData?.avatar_url) {
            const oldPath = extractPathFromUrl(userData.avatar_url);
            const { error: deleteError } = await supabase.storage
            .from('avatars')
            .remove([oldPath]);
            if (deleteError) {
                console.error("Error deleting old avatar:", deleteError);
                return { success: false, error: deleteError.message };
            }
        }
        const file_path = `${user.id}/${Date.now()}_${file.name}`;
        const { error } = await supabase.storage
        .from('avatars')
        .upload(file_path, file);
        if (error) {
            console.error("Error uploading avatar:", error);
            return { success: false, error: error.message };
        }

        const {data: {publicUrl}} = supabase.storage
        .from('avatars')
        .getPublicUrl(file_path);

        const { error: updateError } = await supabase
        .from('users')
        .update({
            avatar_url: publicUrl,
        })
        .eq('id', user.id);
        if (updateError) {
            console.error("Error updating avatar URL:", updateError);
            return { success: false, error: updateError.message };
        }
        revalidatePath('/chat');
        return { success: true };
    } catch (error) {
        console.error("Unexpected error updating avatar:", error);
        return { success: false, error: "Unexpected error occurred" };
    }
}

function extractPathFromUrl(avatar_url: string): string {
    if (!avatar_url.includes('://')) {
        return avatar_url;
    }
    const url = new URL(avatar_url);
    const pathParts = url.pathname.split('/');
    const avatarsIndex = pathParts.indexOf('avatars');
    if (avatarsIndex !== -1 && avatarsIndex < pathParts.length - 1) {
        return pathParts.slice(avatarsIndex + 1).join('/');
    }
    return avatar_url.split('avatars/').pop() || avatar_url;
}


