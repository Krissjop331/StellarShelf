'use client';
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Item, Term } from '@/lib/types';
import { toast } from '@/components/toast';

function Pill({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 text-xs ring-1 transition ${
        active ? 'bg-white/20 ring-white/30' : 'bg-white/5 ring-white/10 hover:bg-white/10'
      }`}
    >
      {active ? '✓ ' : ''}
      {children}
    </button>
  );
}

export default function StatusTagsPanel({ item }: { item: Item }) {
  const qc = useQueryClient();
  const { data: statuses } = useQuery({
    queryKey: ['terms', 'STATUS'],
    queryFn: async () => (await api.get(`/taxonomy?type=STATUS`)).data.data as Term[],
  });
  const { data: categories } = useQuery({
    queryKey: ['terms', 'CATEGORY'],
    queryFn: async () => (await api.get(`/taxonomy?type=CATEGORY`)).data.data as Term[],
  });
  const { data: tags } = useQuery({
    queryKey: ['terms', 'TAG'],
    queryFn: async () => (await api.get(`/taxonomy?type=TAG`)).data.data as Term[],
  });

  const attachedIds = useMemo(
    () => new Set((item.terms || []).map((t) => t.term.id)),
    [item.terms]
  );

  const [showAllCats, setShowAllCats] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [qCat, setQCat] = useState('');
  const [qTag, setQTag] = useState('');

  const norm = (s: string) => s.toLowerCase().trim();
  const catList = useMemo(() => {
    const list = (categories || []).filter((c) =>
      qCat ? norm(c.name).includes(norm(qCat)) : true
    );
    return showAllCats ? list : list.filter((c) => attachedIds.has(c.id));
  }, [categories, attachedIds, showAllCats, qCat]);

  const tagList = useMemo(() => {
    const list = (tags || []).filter((t) => (qTag ? norm(t.name).includes(norm(qTag)) : true));
    return showAllTags ? list : list.filter((t) => attachedIds.has(t.id));
  }, [tags, attachedIds, showAllTags, qTag]);

  // Статус
  const setStatus = useMutation({
    mutationFn: async (termId: string | null) =>
      termId
        ? (await api.post(`/items/${item.id}/status`, { termId })).data
        : (await api.delete(`/items/${item.id}/status`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['item', item.id] });
      toast('Статус обновлён', 'success');
    },
    onError: () => toast('Не удалось обновить статус', 'error'),
  });

  // Термины (теги/категории)
  const attach = useMutation({
    mutationFn: async (termId: string) =>
      (await api.post(`/items/${item.id}/terms`, { termId })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['item', item.id] });
      toast('Термин добавлен', 'success');
    },
    onError: () => toast('Не удалось добавить термин', 'error'),
  });
  const detach = useMutation({
    mutationFn: async (termId: string) =>
      (await api.delete(`/items/${item.id}/terms/${termId}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['item', item.id] });
      toast('Термин удалён', 'success');
    },
    onError: () => toast('Не удалось удалить термин', 'error'),
  });

  const replaceAll = useMutation({
    mutationFn: async (ids: string[]) =>
      (await api.put(`/items/${item.id}/terms`, { termIds: ids })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['item', item.id] });
      toast('Список терминов обновлён', 'success');
    },
    onError: () => toast('Не удалось обновить термины', 'error'),
  });

  const allCatIds = (categories || []).map((c) => c.id);
  const allTagIds = (tags || []).map((t) => t.id);

  return (
    <section className="mt-8 grid gap-4">
      {/* Статус */}
      <div className="rounded-xl border border-white/10 bg-neutral-900 p-4">
        <div className="mb-2 text-sm font-semibold">Статус</div>
        <div className="flex flex-wrap gap-2">
          <Pill active={!item.statusTermId} onClick={() => setStatus.mutate(null)}>
            — нет —
          </Pill>
          {statuses?.map((s) => (
            <Pill
              key={s.id}
              active={item.statusTermId === s.id}
              onClick={() => setStatus.mutate(s.id)}
            >
              {s.name}
            </Pill>
          ))}
        </div>
      </div>

      {/* Категории: сначала привязанные, по кнопке — все */}
      <div className="rounded-xl border border-white/10 bg-neutral-900 p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="text-sm font-semibold">
            Категории{' '}
            {showAllCats ? (
              <span className="text-xs text-neutral-400">(все)</span>
            ) : (
              <span className="text-xs text-neutral-400">(у тайтла)</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input
              value={qCat}
              onChange={(e) => setQCat(e.target.value)}
              placeholder="Поиск…"
              className="rounded-md bg-neutral-800 px-2 py-1 text-xs ring-1 ring-white/10"
            />
            <button
              onClick={() => setShowAllCats((v) => !v)}
              className="rounded-md bg-white/10 px-2 py-1 text-xs hover:bg-white/15"
            >
              {showAllCats ? 'Показать у тайтла' : 'Показать все'}
            </button>
            <button
              onClick={() => replaceAll.mutate([])}
              className="rounded-md bg-white/10 px-2 py-1 text-xs hover:bg-white/15"
              title="Снять все привязки"
            >
              Очистить всё
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {catList.length ? (
            catList.map((c) => {
              const on = attachedIds.has(c.id);
              return (
                <Pill
                  key={c.id}
                  active={on}
                  onClick={() => (on ? detach.mutate(c.id) : attach.mutate(c.id))}
                >
                  {c.name}
                </Pill>
              );
            })
          ) : (
            <span className="text-xs text-neutral-500">ничего не найдено</span>
          )}
        </div>
      </div>

      {/* Теги: сначала привязанные, по кнопке — все */}
      <div className="rounded-xl border border-white/10 bg-neutral-900 p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="text-sm font-semibold">
            Теги{' '}
            {showAllTags ? (
              <span className="text-xs text-neutral-400">(все)</span>
            ) : (
              <span className="text-xs text-neutral-400">(у тайтла)</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input
              value={qTag}
              onChange={(e) => setQTag(e.target.value)}
              placeholder="Поиск…"
              className="rounded-md bg-neutral-800 px-2 py-1 text-xs ring-1 ring-white/10"
            />
            <button
              onClick={() => setShowAllTags((v) => !v)}
              className="rounded-md bg-white/10 px-2 py-1 text-xs hover:bg-white/15"
            >
              {showAllTags ? 'Показать у тайтла' : 'Показать все'}
            </button>
            <button
              onClick={() =>
                replaceAll.mutate(
                  allCatIds
                    .concat(allTagIds)
                    .filter((id) => attachedIds.has(id) && !allCatIds.includes(id))
                )
              } // no-op, оставил для симметрии
              className="hidden rounded-md bg-white/10 px-2 py-1 text-xs hover:bg-white/15"
            >
              {/* зарезервировано */}
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {tagList.length ? (
            tagList.map((t) => {
              const on = attachedIds.has(t.id);
              return (
                <Pill
                  key={t.id}
                  active={on}
                  onClick={() => (on ? detach.mutate(t.id) : attach.mutate(t.id))}
                >
                  {t.name}
                </Pill>
              );
            })
          ) : (
            <span className="text-xs text-neutral-500">ничего не найдено</span>
          )}
        </div>
      </div>
    </section>
  );
}
