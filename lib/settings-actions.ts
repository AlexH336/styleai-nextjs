"use server";
import { createClient } from "@/utils/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const nameSchema = z.string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(30, "Name must be less than 30 characters")
  .regex(/^[a-zA-Z0-9_ ]+$/, "Only letters, numbers, spaces, and underscores allowed");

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