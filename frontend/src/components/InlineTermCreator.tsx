'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { TermType } from '@/lib/types';
import { useState } from 'react';

export default function InlineTermCreator({ itemId }: { itemId: string }) {
  const qc = useQueryClient();
  const [type, setType] = useState<TermType>('TAG');
  const [name, setName] = useState('');

  const create = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/taxonomy', { type, name });
      const termId = data?.id || data?.data?.id; // с учётом нашего ResponseTransformInterceptor
      if (!termId) return;
      if (type === 'STATUS') {
        await api.post(`/items/${itemId}/status`, { termId });
      } else {
        await api.post(`/items/${itemId}/terms`, { termId });
      }
      return termId;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['item', itemId] });
      qc.invalidateQueries({ queryKey: ['terms', 'STATUS'] });
      qc.invalidateQueries({ queryKey: ['terms', 'TAG'] });
      qc.invalidateQueries({ queryKey: ['terms', 'CATEGORY'] });
      setName('');
    },
  });

  return (
    <div className="rounded-lg border border-white/10 bg-neutral-900 p-3">
      <div className="mb-2 text-sm font-semibold">Создать термин и прикрепить</div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <select
          value={type}
          onChange={(e) => setType(e.target.value as TermType)}
          className="rounded-md bg-neutral-800 px-2 py-1 ring-1 ring-white/10"
        >
          <option value="STATUS">STATUS</option>
          <option value="CATEGORY">CATEGORY</option>
          <option value="TAG">TAG</option>
        </select>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Название"
          className="w-56 rounded-md bg-neutral-800 px-2 py-1 ring-1 ring-white/10"
        />
        <button
          disabled={!name}
          onClick={() => create.mutate()}
          className="rounded-md bg-white/10 px-3 py-1.5 hover:bg-white/15 disabled:opacity-50"
        >
          Добавить
        </button>
      </div>
    </div>
  );
}
