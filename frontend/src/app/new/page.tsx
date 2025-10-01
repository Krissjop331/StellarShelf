/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useRef, useState } from 'react';

export default function NewItemPage() {
  const [pending, setPending] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const createItem = useMutation({
    mutationFn: async (payload: any) => (await api.post('/items', payload)).data.data,
    onSuccess: (data) => {
      window.location.href = `/item/${data.id}`;
    },
    onError: () => setPending(false),
  });

  const onUploadCover = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const form = new FormData();
      form.append('file', file);
      const { data } = await api.post('/files/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      let url: string = data?.preview || data?.url;
      const base = (api.defaults?.baseURL || process.env.NEXT_PUBLIC_API_URL || '').replace(
        /\/+$/,
        ''
      );
      if (url?.startsWith('/')) url = `${base}${url}`;
      if (coverInputRef.current) coverInputRef.current.value = url;
      setPreview(url);
    };
    input.click();
  };

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Создать тайтл</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPending(true);
          const fd = new FormData(e.currentTarget as HTMLFormElement);
          createItem.mutate({
            type: (fd.get('type') as string) || 'COMIC',
            title: fd.get('title'),
            originalTitle: fd.get('originalTitle') || undefined,
            description: fd.get('description') || undefined,
            coverUrl: fd.get('coverUrl') || undefined,
            year: fd.get('year') ? Number(fd.get('year')) : undefined,
          });
        }}
      >
        <label className="text-sm text-neutral-300">Тип</label>
        <select
          name="type"
          className="mb-2 rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
          defaultValue="COMIC"
        >
          <option value="COMIC">Комикс/Манга</option>
          <option value="BOOK">Книга</option>
          <option value="ANIME">Аниме</option>
          <option value="MOVIE">Фильм</option>
        </select>

        <label className="mt-2 block text-sm text-neutral-300">Название</label>
        <input
          name="title"
          required
          className="w-full rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
        />

        <label className="mt-2 block text-sm text-neutral-300">Оригинальное название</label>
        <input
          name="originalTitle"
          className="w-full rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
        />

        <label className="mt-2 block text-sm text-neutral-300">Описание</label>
        <textarea
          name="description"
          rows={4}
          className="w-full rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
        />

        <label className="mt-2 block text-sm text-neutral-300">Год</label>
        <input
          name="year"
          type="number"
          className="w-full rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
        />

        <label className="mt-2 block text-sm text-neutral-300">Обложка (URL)</label>
        <div className="flex items-center gap-2">
          <input
            ref={coverInputRef}
            name="coverUrl"
            className="w-full rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
          />
          <button
            type="button"
            onClick={onUploadCover}
            className="rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/15"
          >
            Загрузить
          </button>
        </div>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="preview" className="mt-2 h-40 w-auto rounded-lg" />
        )}

        <div className="pt-2">
          <button
            disabled={pending}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500 disabled:opacity-60"
          >
            {pending ? 'Создаю…' : 'Создать'}
          </button>
        </div>
      </form>
    </main>
  );
}
