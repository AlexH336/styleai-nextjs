'use server';

import { createClient } from "@/utils/supabase/server";

export async function getCookieStatus() {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        return null;
    }

    const { error, data } = await supabase
        .from('users')
        .select('cookie_status')
        .eq('id', user.id)
        .single();

    if (error) {
        console.error("Error fetching user cookie_status:", error);
        return null;
    }
    
    return data?.cookie_status;
}

export async function acceptCookieConsent(){
    const supabase = await createClient();
    const { data: { user }} = await supabase.auth.getUser();
    if (!user){
        return { success: false, error: "not_authenticated" };
    }
    const { error } = await supabase
    .from('users')
    .update({
        cookie_status: 'accepted',
    })
    .eq('id', user.id);
    if (error){
        console.error("Error updating user cookie_status");
        return { success: false, error: error.message };
    }
    return { success: true };
}

export async function declineCookieConsent(){
    const supabase = await createClient();
    const { data: { user }} = await supabase.auth.getUser();

    if (!user){
        return { success: false, error: "not_authenticated" };
    }
    const { error } = await supabase
    .from('users')
    .update({
        cookie_status: 'rejected',
    })
    .eq('id', user.id);
    if (error){
        console.error("Error updating user cookie_status");
        return { success: false, error: error.message };
    }
    return { success: true };
}