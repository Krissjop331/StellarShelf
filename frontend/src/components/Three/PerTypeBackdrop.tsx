'use client';
import React from 'react';
import Image from 'next/image';

export default function PerTypeBackdrop({ variant }:{ variant: 'ALL'|'BOOK'|'COMIC'|'ANIME'|'MOVIE' }) {
  // Map media type to theme + bg classes
  const themeMap: Record<string, {theme:string, cls:string, img:string|null}> = {
    ALL:   { theme: 'default', cls: 'bg-stars', img: null },
    BOOK:  { theme: 'books', cls: 'bg-paper', img: '/bg/books.jpg' },
    COMIC: { theme: 'comics', cls: 'bg-halftone', img: '/bg/comics.jpg' },
    ANIME: { theme: 'anime', cls: 'bg-kenburns', img: '/bg/anime.jpg' },
    MOVIE: { theme: 'movies', cls: 'bg-film', img: '/bg/movies.jpg' },
  };
  const conf = themeMap[variant] ?? themeMap.ALL;

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {conf.img && (
        <Image
          src={conf.img}
          alt="background"
          fill
          sizes="100vw"
          priority
          className={`object-cover ${conf.cls}`}
        />
      )}
      {!conf.img && <div className={`absolute inset-0 ${conf.cls}`} />}
      {/* common overlays per theme */}
      {variant === 'MOVIE' && (
        <>
          <div aria-hidden className="grain absolute inset-0 mix-blend-soft-light opacity-35" />
          <div aria-hidden className="scanline absolute inset-0 opacity-25" />
          <div aria-hidden className="vignette absolute inset-0" />
        </>
      )}
      {variant === 'COMIC' && <div aria-hidden className="dots-overlay absolute inset-0 opacity-35" />}
      {variant === 'ANIME' && <div aria-hidden className="sakura absolute inset-0" />}
    </div>
  );
}
