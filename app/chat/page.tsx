import ChatPage from '@/components/chat/ChatPage';
import {redirect} from "next/navigation";
import { createClient } from '@/utils/supabase/server';

export default async function Page() {
  const supabase = await createClient();
  const {data,error} = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect('/sign-in');
  }
  return <ChatPage user={data.user} />;
}
