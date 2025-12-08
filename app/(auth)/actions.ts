'use server'
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/utils/supabase/server"
import { z } from "zod"

export async function signin(
    state: { error: string | null} | null,
    formData: FormData) {
    const supabase = await createClient()

    const parsedData = z
        .object({
            email: z.string().email(),
            password: z.string().min(6),
        })
        .safeParse({
            email: formData.get("email"),
            password: formData.get("password"),
        })

    if (!parsedData.success) {
        return { error: 'Invalid email or password format' };
    }

    const { error } = await supabase.auth.signInWithPassword(parsedData.data);
    if (error) {
        return { error: 'Invalid email or password' };
    }
    revalidatePath('/');
    redirect('/chat');
}


export async function signup(
    state: { error: string | null} | null,
    formData: FormData
) {
    console.log('[INFO] Signup action called');
    
    const supabase = await createClient();
    console.log('[INFO] Supabase client created');

    const parsedData = z
        .object({
            full_name: z.string().min(1),
            email: z.string().email(),
            password: z.string().min(6),
            terms_accepted: z.boolean()
        })
        .safeParse({
            email: formData.get("email"),
            password: formData.get("password"),
            full_name: formData.get("full_name"),
            terms_accepted: formData.get("terms_accepted") === "true"
        })
    
    console.log('[INFO] Validation result:', parsedData.success);
    if (!parsedData.success) {
        console.log('[ERROR] Validation failed:', parsedData.error);
        return { error: 'Invalid data' };
    }
    
    console.log('[INFO] Calling Supabase signUp with:', { 
        email: parsedData.data.email,
        hasPassword: !!parsedData.data.password 
    });
        
    const { error } = await supabase.auth.signUp({
        email: parsedData.data.email,
        password: parsedData.data.password,
        options: {
            data: {
                full_name: parsedData.data.full_name,  // Store name in user metadata
                terms_accepted: true
            }
        }
    });

    if (error) {
        console.log('[ERROR] Supabase error:', error);
        return { error: 'Signup failed' };
    }
    
    console.log('[SUCCESS] Signup successful, redirecting...');
    revalidatePath('/sign-up');
    redirect(`/confirm-email?email=${encodeURIComponent(formData.get("email") as string)}`)
}

export async function signout() {
    const supabase = await createClient();
    const {error} = await supabase.auth.signOut();
    if (error) {
        console.log('[ERROR] Signout failed:', error);
        return { error: 'Signout failed' };
    }
    revalidatePath('/');
    redirect('/');
}

export async function forgotPassword(
    state: { error: string | null} | null,
    formData: FormData
) {
    const supabase = await createClient();
    const parsedEmail = z.string().email().safeParse(formData.get("email"));

    if (!parsedEmail.success) {
        return { error: 'Invalid email address' };
    }
    const {error} = await supabase.auth.resetPasswordForEmail(parsedEmail.data, {redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password/confirm`});
    if (error) {
        return { error: 'Failed to send password reset email' };
    }
    console.log('[SUCCESS] Password reset email sent, redirecting...');
    revalidatePath('/check-your-email');
    redirect('/check-your-email');
}

export async function resetPassword(
    state: { error: string | null} | null,
    formData: FormData
) {
    const supabase = await createClient();
    const parsedPassword = z.object({
        password: z.string().min(6),
        confirmPassword: z.string().min(6)
    }).refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
    }).safeParse({
        password: formData.get("password"),
        confirmPassword: formData.get("confirmPassword")
    });

    if (!parsedPassword.success) {
        console.log('[ERROR] Password validation failed:', parsedPassword.error);
        return { error: 'Invalid password' };
    }
    const { error } = await supabase.auth.updateUser({ password: parsedPassword.data.password });
    if (error) {
        console.log('[ERROR] Supabase updateUser error:', error);
        return { error: 'Password reset failed' };
    }
    console.log('[SUCCESS] Password reset successful, redirecting...');
    revalidatePath('/sign-in');
    redirect('/sign-in');
}