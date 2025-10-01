'use client';
import dynamic from 'next/dynamic';

const LibraryHero = dynamic(() => import('@/components/Three/LibraryHero'), { ssr: false });

export default function ClientLibraryHero() {
  return <LibraryHero />;
}
