import { ResetPassword } from "@/components/ResetPassword";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const { data: {user} } = await supabase.auth.getUser();

  if(!user) {
    redirect('/sign-in');
  }
    return <ResetPassword />;
}