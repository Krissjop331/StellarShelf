'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition-[background,backdrop-filter,box-shadow] ${scrolled ? 'backdrop-blur-xl bg-black/30 shadow-[0_10px_30px_rgba(0,0,0,0.2)]' : 'backdrop-blur-sm bg-transparent'}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="group relative font-semibold tracking-tight">
          <span className="relative z-10">AI Library</span>
          <span aria-hidden className="absolute inset-x-0 -bottom-1 h-px scale-x-0 bg-gradient-to-r from-indigo-400 via-sky-300 to-cyan-300 transition-transform duration-300 group-hover:scale-x-100" />
        </Link>
        <nav className="flex items-center gap-1 text-sm text-neutral-300">
          {([
            ['/library','Библиотека'],
            ['/notes','Заметки'],
            ['/terms','Термины'],
          ] as const).map(([href, label]) => (
            <Link key={href} href={href} className="group relative rounded-md px-3 py-1.5 hover:text-white">
              {label}
              <span aria-hidden className="absolute inset-x-1 -bottom-[2px] h-px scale-x-0 bg-white/50 transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
          <Link href="/new" className="ml-2 rounded-md bg-white/10 px-3 py-1.5 font-medium hover:bg-white/15">
            + Добавить
          </Link>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('app:palette:open'))}
            className="ml-1 rounded-md bg-white/5 px-2 py-1 hover:bg-white/10"
            title="Командная палитра (Ctrl/Cmd + K)"
          >
            ⌘K
          </button>
        </nav>
      </div>
    </header>
  );
}
