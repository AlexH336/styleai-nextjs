import ChatPage from '@/components/chat/ChatPage';
import {redirect} from "next/navigation";
import { createClient } from '@/utils/supabase/server';
import { Toaster } from 'sonner';
import { OnboardingGate } from '@/components/toasts/OnboardingGate';
import { getOnboardingStatus } from '@/lib/actions';
import { ProfileProvider } from '@/contexts/userContext';
import { getUserConversations } from './actions';

export default async function Page({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {data,error} = await supabase.auth.getUser();
  const onboardingStatus = await getOnboardingStatus();

  if (error || !data.user) {
    redirect('/sign-in');
  }

  const conversationList = await getUserConversations(data.user.id);

  const {data: profileData, error: profileError} = await supabase
  .from('users')
  .select('full_name, gender, age_range, style_goals, style_vibes, budget_range, color_palettes, avatar_url, email, id')
  .eq('id', data.user.id)
  .single();

  if (profileError) {
    return { success: false, error: profileError.message };
  }

  return (
    <ProfileProvider profile={profileData}>
  <>
    <ChatPage user={data.user} conversations={conversationList} />
    <OnboardingGate onboarding_status={onboardingStatus} />
    {children}
  </>
    </ProfileProvider>
  );
}
