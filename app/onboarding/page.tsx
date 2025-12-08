import { Onboarding } from "@/components/Onboarding";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";


export default async function OnboardingPage() {

  const supabase = await createClient();
  const { data: {user} } = await supabase.auth.getUser();

  if(!user) {
    redirect('/sign-in');
  }
  
  const {data : userData} = await supabase
    .from('users')
    .select('onboarding_completed')
    .eq('id', user.id)
    .single();
    
  if(userData?.onboarding_completed) {
    redirect('/chat');
  }

  return <Onboarding />;
}