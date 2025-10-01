/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { MediaType, Term, TermType } from '@/lib/types';
import ConfirmModal from '@/components/ConfirmModal';
import { toast } from '@/components/toast';

const TYPES: TermType[] = ['STATUS', 'CATEGORY', 'TAG'];
const MEDIA: MediaType[] = ['COMIC', 'BOOK', 'ANIME', 'MOVIE'];

export default function TermsPage() {
  const qc = useQueryClient();
  const [currentType, setCurrentType] = useState<TermType>('STATUS');
  const [q, setQ] = useState('');

  const { data: allCategories } = useQuery({
    queryKey: ['terms', 'CATEGORY'],
    queryFn: async () => (await api.get('/taxonomy?type=CATEGORY')).data.data as Term[],
  });
  const { data: terms } = useQuery({
    queryKey: ['terms', currentType],
    queryFn: async () => (await api.get(`/taxonomy?type=${currentType}`)).data.data as Term[],
  });

  const filtered = useMemo(
    () => (terms || []).filter((t) => t.name.toLowerCase().includes(q.toLowerCase())),
    [terms, q]
  );

  const create = useMutation({
    mutationFn: async (payload: {
      type: TermType;
      name: string;
      media: MediaType[];
      parentId?: string;
    }) => (await api.post('/taxonomy', payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['terms', currentType] });
      toast('Создано', 'success');
    },
    onError: (e: any) => toast(e?.response?.data?.error || 'Ошибка', 'error'),
  });

  const update = useMutation({
    mutationFn: async ({
      id,
      name,
      media,
      parentId,
    }: {
      id: string;
      name: string;
      media: MediaType[];
      parentId?: string;
    }) => (await api.patch(`/taxonomy/${id}`, { name, media, parentId })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['terms', currentType] });
      toast('Сохранено', 'success');
    },
    onError: (e: any) => toast(e?.response?.data?.error || 'Ошибка', 'error'),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/taxonomy/${id}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['terms', currentType] });
      toast('Удалено', 'success');
    },
    onError: (e: any) =>
      toast(e?.response?.data?.error || 'Нельзя удалить — используется', 'error'),
  });

  return (
    <main className="mx-auto max-w-6xl p-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setCurrentType(t)}
            className={`rounded-md px-3 py-1.5 text-sm ring-1 ring-white/10 ${
              currentType === t ? 'bg-white/15' : 'bg-white/5 hover:bg-white/10'
            }`}
          >
            {t}
          </button>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Поиск по названию"
          className="ml-auto w-full max-w-xs rounded-md bg-neutral-900 px-3 py-1.5 text-sm ring-1 ring-white/10"
        />
      </div>

      <section className="mb-6 rounded-xl border border-white/10 bg-neutral-900 p-3">
        <h2 className="mb-2 text-sm font-semibold">Создать {currentType}</h2>
        <CreateTermForm
          type={currentType}
          onCreate={(payload) => create.mutate(payload)}
          categories={allCategories || []}
        />
      </section>

      <section className="rounded-xl border border-white/10 bg-neutral-900 p-3">
        <h2 className="mb-2 text-sm font-semibold">Список ({filtered.length})</h2>
        <div className="grid grid-cols-1 gap-2">
          {filtered.map((t) => (
            <TermRow
              key={t.id}
              term={t}
              type={currentType}
              categories={allCategories || []}
              onUpdate={update.mutate}
              onRemove={remove.mutate}
            />
          ))}
          {!filtered.length && (
            <div className="rounded-lg bg-white/5 p-4 text-center text-neutral-400">Пусто</div>
          )}
        </div>
      </section>
    </main>
  );
}
function CreateTermForm({
  type,
  categories,
  onCreate,
}: {
  type: TermType;
  categories: Term[];
  onCreate: (payload: {
    type: TermType;
    name: string;
    media: MediaType[];
    parentId?: string;
  }) => void;
}) {
  const [name, setName] = useState('');
  const [media, setMedia] = useState<MediaType[]>(['COMIC', 'BOOK', 'ANIME', 'MOVIE']);
  const [parentId, setParentId] = useState<string>('');

  const toggle = (m: MediaType) =>
    setMedia((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));

  return (
    <form
      className="grid grid-cols-1 gap-2 md:grid-cols-[1fr,auto]"
      onSubmit={(e) => {
        e.preventDefault();
        onCreate({
          type,
          name,
          media,
          parentId: type === 'CATEGORY' && parentId ? parentId : undefined,
        });
        setName('');
      }}
    >
      <div className="grid gap-2 md:grid-cols-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={`Название ${type.toLowerCase()}`}
          className="rounded-md bg-neutral-800 px-3 py-1.5 text-sm ring-1 ring-white/10"
        />
        <div className="flex flex-wrap items-center gap-2 rounded-md bg-neutral-800 p-2 ring-1 ring-white/10">
          {MEDIA.map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => toggle(m)}
              className={`rounded px-2 py-1 text-xs ring-1 ring-white/10 ${
                media.includes(m) ? 'bg-white/15' : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        {type === 'CATEGORY' && (
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="rounded-md bg-neutral-800 px-3 py-1.5 text-sm ring-1 ring-white/10"
          >
            <option value="">Без родителя</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="flex items-center justify-end">
        <button className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium hover:bg-indigo-500">
          Создать
        </button>
      </div>
    </form>
  );
}
function TermRow({
  term,
  type,
  categories,
  onUpdate,
  onRemove,
}: {
  term: Term;
  type: TermType;
  categories: Term[];
  onUpdate: (p: { id: string; name: string; media: MediaType[]; parentId?: string }) => void;
  onRemove: (id: string) => void;
}) {
  const [name, setName] = useState(term.name);
  const [media, setMedia] = useState<MediaType[]>(term.media || []);
  const [parentId, setParentId] = useState<string>(term.parentId || '');
  const [confirm, setConfirm] = useState(false);

  const toggle = (m: MediaType) =>
    setMedia((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));

  return (
    <div className="grid items-center gap-2 rounded-lg border border-white/10 bg-neutral-950 p-2 md:grid-cols-[1fr,auto]">
      <div className="grid gap-2 md:grid-cols-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-md bg-neutral-800 px-3 py-1.5 text-sm ring-1 ring-white/10"
        />
        <div className="flex flex-wrap items-center gap-2 rounded-md bg-neutral-800 p-2 ring-1 ring-white/10">
          {MEDIA.map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => toggle(m)}
              className={`rounded px-2 py-1 text-xs ring-1 ring-white/10 ${
                media.includes(m) ? 'bg-white/15' : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        {type === 'CATEGORY' && (
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="rounded-md bg-neutral-800 px-3 py-1.5 text-sm ring-1 ring-white/10"
          >
            <option value="">Без родителя</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          onClick={() =>
            onUpdate({
              id: term.id,
              name,
              media,
              parentId: type === 'CATEGORY' && parentId ? parentId : undefined,
            })
          }
          className="rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/15"
        >
          Сохранить
        </button>
        <button
          onClick={() => setConfirm(true)}
          className="rounded-md bg-rose-600 px-3 py-1.5 text-sm font-medium hover:bg-rose-500"
        >
          Удалить
        </button>
      </div>
      <ConfirmModal
        open={confirm}
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          onRemove(term.id);
        }}
        description="Термин будет удалён. Если он где-то привязан — бэкенд вернёт ошибку."
      />
    </div>
  );
}
