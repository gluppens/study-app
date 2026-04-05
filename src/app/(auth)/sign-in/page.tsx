import { signInWithOtp } from '@/features/auth/actions';

export default function SignInPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <form action={signInWithOtp} className="w-full space-y-3 rounded border border-slate-200 bg-white p-4">
        <h1 className="text-lg font-semibold">Sign in</h1>
        <p className="text-sm text-slate-600">Use email magic-link / OTP.</p>
        <input name="email" type="email" placeholder="you@example.com" required />
        <button type="submit" className="w-full">Send sign-in link</button>
      </form>
    </main>
  );
}
