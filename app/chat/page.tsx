import ChatPage from '@/components/chat/ChatPage';
import {redirect} from "next/navigation";
import { createClient } from '@/utils/supabase/server';
import { Toaster } from 'sonner';
import { OnboardingGate } from '@/components/toasts/OnboardingGate';
import { getOnboardingStatus } from '@/lib/actions';

export default async function Page({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {data,error} = await supabase.auth.getUser();
  const onboardingStatus = await getOnboardingStatus();

  if (error || !data.user) {
    redirect('/sign-in');
  }
  return (
  <>
    <ChatPage user={data.user} />
    <Toaster
    duration={Infinity}
    />
    <OnboardingGate onboarding_status={onboardingStatus} />
    {children}
  </>
  );
}
