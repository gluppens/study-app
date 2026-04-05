import Link from 'next/link';
import { signOut } from '@/features/auth/actions';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-3 py-2">
      <header className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
        <Link href="/courses" className="font-semibold">Study App</Link>
        <form action={signOut}>
          <button type="submit">Sign out</button>
        </form>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
