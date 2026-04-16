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
  .select('full_name, gender, lifestyle_category, budget_range, avatar_url, email, id, learned_embedding')
  .eq('id', data.user.id)
  .single();

  if (profileError) {
    return { success: false, error: profileError.message };
  }

  const { count: prefCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('id', data.user.id)
    .not('preference_embeddings', 'is', null);

  const hasStylePreferences = (prefCount ?? 0) > 0;
  const hasInteractions = profileData.learned_embedding !== null;

  return (
    <ProfileProvider profile={profileData}>
  <>
    <ChatPage user={data.user} conversations={conversationList} hasStylePreferences={hasStylePreferences} hasInteractions={hasInteractions} />
    <OnboardingGate onboarding_status={onboardingStatus} />
    {children}
  </>
    </ProfileProvider>
  );
}
