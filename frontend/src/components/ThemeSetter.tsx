'use client';
import { useEffect } from 'react';

type Variant = 'default' | 'books' | 'comics' | 'anime' | 'movies' | 'all';

export default function ThemeSetter({ variant }: { variant: Variant }) {
  useEffect(() => {
    const el = document.documentElement;
    if (!el) return;
    const prev = el.getAttribute('data-theme') || 'default';
    el.setAttribute('data-theme', variant);
    return () => {
      // do not reset to prev on unmount to avoid flicker between pages
    };
  }, [variant]);
  return null;
}
