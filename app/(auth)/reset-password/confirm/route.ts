import { createClient } from '@/utils/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.redirect(new URL('/forgot-password', request.url));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error('[ERROR] Code exchange failed:', error);
    return NextResponse.redirect(new URL('/error', request.url));
  }

  // Redirect to reset password page (without code in URL)
  return NextResponse.redirect(new URL('/reset-password', request.url));
}