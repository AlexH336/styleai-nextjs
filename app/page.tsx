import { LandingPage } from "@/components/LandingPage";
import { UserProvider } from "@/contexts/userContext";
import { createClient } from "@/utils/supabase/server";


export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
 <UserProvider user={ data.user }>
  <LandingPage />
 </UserProvider>
  );
}
