/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useEffect, useState } from 'react';
import type { ToastKind } from './toast';

type ToastItem = { id: string; message: string; kind: ToastKind };

export default function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const { id, message, kind } = (e as CustomEvent).detail as ToastItem;
      setItems((prev) => [...prev, { id, message, kind }]);
      setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3000);
    };
    window.addEventListener('app:toast', onToast as any);
    return () => window.removeEventListener('app:toast', onToast as any);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-[100] mx-auto flex max-w-md flex-col gap-2 px-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-lg border px-3 py-2 text-sm shadow-lg ${
            t.kind === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : t.kind === 'error'
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
              : 'border-white/20 bg-white/10 text-white'
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
