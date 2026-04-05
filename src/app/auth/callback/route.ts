import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ensureOnboardingForUser } from '@/features/courses/onboarding';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.exchangeCodeForSession(code);
    await ensureOnboardingForUser();
  }

  return NextResponse.redirect(new URL('/courses', request.url));
}
