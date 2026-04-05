import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Study App',
  description: 'Personal study app phase 0/1'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
