/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useEffect, useMemo, useState } from 'react';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((s) => !s);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('app:palette:open', onOpen as any);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('app:palette:open', onOpen as any);
    };
  }, []);

  const actions = useMemo(
    () => [
      { id: 'new', label: 'Добавить тайтл', run: () => (window.location.href = '/new') },
      { id: 'lib', label: 'Открыть библиотеку', run: () => (window.location.href = '/library') },
      { id: 'notes', label: 'Открыть заметки', run: () => (window.location.href = '/notes') },
    ],
    []
  );

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-start bg-black/50 pt-[10vh]">
      <div className="mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-neutral-950">
        <div className="border-b border-white/10 p-2 text-sm text-neutral-400">
          Команды (Ctrl/Cmd + K)
        </div>
        <ul className="max-h-[50vh] divide-y divide-white/5">
          {actions.map((a) => (
            <li key={a.id}>
              <button
                onClick={() => {
                  setOpen(false);
                  a.run();
                }}
                className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-white/5"
              >
                <span>{a.label}</span>
                <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">↩</kbd>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
