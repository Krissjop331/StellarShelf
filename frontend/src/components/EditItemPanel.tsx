/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { Item } from '@/lib/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/toast';

export default function EditItemPanel({ item, onClose }: { item: Item; onClose: () => void }) {
  const qc = useQueryClient();
  const [pending, setPending] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [originalTitle, setOriginalTitle] = useState(item.originalTitle ?? '');
  const [type, setType] = useState(item.type);
  const [year, setYear] = useState((item.year ?? '') as any);
  const [description, setDescription] = useState(item.description ?? '');
  const [coverUrl, setCoverUrl] = useState(item.coverUrl ?? '');

  const update = useMutation({
    mutationFn: async () =>
      (
        await api.patch(`/items/${item.id}`, {
          title,
          originalTitle: originalTitle || null,
          type,
          year: year ? Number(year) : null,
          description: description || null,
          coverUrl: coverUrl || null,
        })
      ).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['item', item.id] });
      toast('Тайтл обновлён', 'success');
      onClose();
    },
    onError: (e: any) => toast(e?.response?.data?.error || 'Не удалось обновить', 'error'),
  });

  const onUploadCover = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      const form = new FormData();
      form.append('file', f);
      const { data } = await api.post('/files/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      let url: string = data?.preview || data?.url;
      const base = (api.defaults?.baseURL || process.env.NEXT_PUBLIC_API_URL || '').replace(
        /\/+$/,
        ''
      );
      if (url?.startsWith('/')) url = `${base}${url}`;
      setCoverUrl(url);
    };
    input.click();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <div className="w-full max-w-xl rounded-xl border border-white/10 bg-neutral-950">
        <div className="border-b border-white/10 p-3 text-sm font-semibold">
          Редактирование тайтла
        </div>
        <div className="p-3">
          <div className="grid gap-2">
            <label className="text-sm text-neutral-300">Название</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
            />

            <label className="mt-2 text-sm text-neutral-300">Оригинальное название</label>
            <input
              value={originalTitle}
              onChange={(e) => setOriginalTitle(e.target.value)}
              className="rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
            />

            <label className="mt-2 text-sm text-neutral-300">Тип</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
            >
              <option value="COMIC">Комикс/Манга</option>
              <option value="BOOK">Книга</option>
              <option value="ANIME">Аниме</option>
              <option value="MOVIE">Фильм</option>
            </select>

            <label className="mt-2 text-sm text-neutral-300">Год</label>
            <input
              value={year}
              onChange={(e) => setYear(e.target.value)}
              type="number"
              className="rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
            />

            <label className="mt-2 text-sm text-neutral-300">Описание</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
            />

            <label className="mt-2 text-sm text-neutral-300">Обложка (URL)</label>
            <div className="flex items-center gap-2">
              <input
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="flex-1 rounded-lg bg-neutral-900 p-2 ring-1 ring-white/10"
              />
              <button
                onClick={onUploadCover}
                className="rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/15"
              >
                Загрузить
              </button>
            </div>
            {coverUrl && <img src={coverUrl} alt="" className="mt-2 h-40 w-auto rounded-lg" />}

            <div className="mt-3 flex justify-end gap-2">
              <button
                onClick={onClose}
                className="rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/15"
              >
                Отмена
              </button>
              <button
                disabled={pending}
                onClick={() => update.mutate()}
                className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium hover:bg-indigo-500 disabled:opacity-60"
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
