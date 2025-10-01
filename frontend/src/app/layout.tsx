import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';
import GlobalBackground from '@/components/Three/GlobalBackground';
import Link from 'next/link';
import CommandPalette from '@/components/CommandPalette';
import Toaster from '@/components/Toaster';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: 'AI Library',
  description: 'Personal media notes',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-dvh text-neutral-100 selection:bg-indigo-500/30">
        <Providers>
          <Header />

          <CommandPalette />
          <Toaster />

          <GlobalBackground />

          {children}
        </Providers>
      </body>
    </html>
  );
}
