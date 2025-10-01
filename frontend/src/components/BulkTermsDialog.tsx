/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Item, Term } from '@/lib/types';
import { toast } from '@/components/toast';

export default function BulkTermsDialog({
  item,
  open,
  onClose,
}: {
  item: Item;
  open: boolean;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const { data: tags } = useQuery({
    queryKey: ['terms', 'TAG'],
    queryFn: async () => (await api.get(`/taxonomy?type=TAG`)).data.data as Term[],
  });
  const { data: categories } = useQuery({
    queryKey: ['terms', 'CATEGORY'],
    queryFn: async () => (await api.get(`/taxonomy?type=CATEGORY`)).data.data as Term[],
  });

  const initialSelected = useMemo(
    () => new Set((item.terms || []).map((t) => t.term.id)),
    [item.terms]
  );
  const [selected, setSelected] = useState<Set<string>>(initialSelected);

  useEffect(() => {
    if (open) setSelected(new Set(initialSelected));
  }, [open, initialSelected]);

  const toggle = (id: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    const all = [...(categories || []), ...(tags || [])].map((t) => t.id);
    setSelected(new Set(all));
  };
  const clearAll = () => setSelected(new Set());

  const { mutate, isPending } = useMutation({
    mutationFn: async () =>
      (await api.put(`/items/${item.id}/terms`, { termIds: Array.from(selected) })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['item', item.id] });
      toast('Сохранено', 'success');
      onClose();
    },
    onError: (e: any) => toast(e?.response?.data?.error || 'Не удалось сохранить', 'error'),
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <div className="max-h-[90dvh] w-full max-w-3xl overflow-auto rounded-xl border border-white/10 bg-neutral-950 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold">Управление терминами</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={clearAll}
              className="rounded-md bg-white/5 px-2 py-1 text-xs hover:bg-white/10"
            >
              Снять всё
            </button>
            <button
              onClick={selectAll}
              className="rounded-md bg-white/5 px-2 py-1 text-xs hover:bg-white/10"
            >
              Выбрать всё
            </button>
            <button
              onClick={onClose}
              className="rounded-md bg-white/10 px-2 py-1 text-sm hover:bg-white/15"
            >
              Закрыть
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="mb-2 text-sm font-semibold">Категории</div>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {categories?.map((c) => (
                <label
                  key={c.id}
                  className={`flex items-center gap-2 rounded-md border border-white/10 bg-neutral-900 p-2 ${
                    selected.has(c.id) ? 'ring-1 ring-white/30' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected.has(c.id)}
                    onChange={() => toggle(c.id)}
                  />
                  <span className="text-sm">{c.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold">Теги</div>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {tags?.map((t) => (
                <label
                  key={t.id}
                  className={`flex items-center gap-2 rounded-md border border-white/10 bg-neutral-900 p-2 ${
                    selected.has(t.id) ? 'ring-1 ring-white/30' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected.has(t.id)}
                    onChange={() => toggle(t.id)}
                  />
                  <span className="text-sm">{t.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/15"
          >
            Отмена
          </button>
          <button
            onClick={() => mutate()}
            disabled={isPending}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium hover:bg-indigo-500 disabled:opacity-60"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}
