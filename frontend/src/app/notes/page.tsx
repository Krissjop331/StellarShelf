'use client';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { MediaType } from '@/lib/types';

export default function NotesPage() {
  const [q, setQ] = useState('');
  const [type, setType] = useState<MediaType | 'ALL'>('ALL');

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (type !== 'ALL') p.set('type', type);
    return p.toString();
  }, [q, type]);

  const { data, isLoading } = useQuery({
    queryKey: ['notes-all', queryString],
    queryFn: async () =>
      (await api.get(`/notes/all${queryString ? `?${queryString}` : ''}`)).data.data as Array<{
        id: string;
        title?: string;
        content: string;
        images: { id: string; url: string }[];
        updatedAt: string;
        item: { id: string; title: string; type: MediaType };
      }>,
  });

  const types: (MediaType | 'ALL')[] = ['ALL', 'COMIC', 'BOOK', 'ANIME', 'MOVIE'];

  return (
    <main className="mx-auto max-w-6xl p-4">
      <div className="mb-4 flex items-center gap-2">
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`rounded-md px-3 py-1.5 text-sm ring-1 ring-white/10 ${
              type === t ? 'bg-white/15' : 'bg-white/5 hover:bg-white/10'
            }`}
          >
            {t}
          </button>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Поиск в заметках"
          className="ml-auto w-full max-w-xs rounded-md bg-neutral-900 px-3 py-1.5 text-sm ring-1 ring-white/10"
        />
      </div>

      {isLoading && <div className="text-neutral-400">Загрузка…</div>}
      <div className="grid grid-cols-1 gap-4">
        {data?.map((n) => (
          <article key={n.id} className="rounded-xl border border-white/10 bg-neutral-900 p-3">
            <a href={`/item/${n.item.id}`} className="text-xs text-neutral-400 hover:underline">
              {n.item.type} · {n.item.title}
            </a>
            {n.title && <h3 className="mb-1 text-base font-semibold">{n.title}</h3>}
            <div
              className="prose prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: n.content }}
            />
            {n.images?.length ? (
              <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-6">
                {n.images.map((img) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={img.id}
                    src={img.url}
                    alt=""
                    className="h-24 w-full rounded-lg object-cover"
                  />
                ))}
              </div>
            ) : null}
          </article>
        ))}
        {!isLoading && !data?.length && (
          <div className="rounded-xl border border-white/10 bg-neutral-900 p-6 text-center text-neutral-400">
            Пусто
          </div>
        )}
      </div>
    </main>
  );
}
