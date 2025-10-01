'use client';
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { MediaType, Term, TermType } from '@/lib/types';

export type FiltersState = {
  type: MediaType | 'ALL';
  q: string;
  statusTermId?: string;
  termIds: string[]; // TAG/CATEGORY
  filterMode: 'any' | 'all';
  sort: 'updatedAt:desc' | 'title:asc' | 'year:desc' | 'rating:desc';
  backgroundTheme: 'auto' | 'books' | 'comics' | 'anime' | 'movies'; // новое поле для фона
};

export default function LibraryFilters({
  value,
  onChange,
}: {
  value: FiltersState;
  onChange: (v: FiltersState) => void;
}) {
  const { data: statuses } = useQuery({
    queryKey: ['terms', 'STATUS'],
    queryFn: async () => (await api.get(`/taxonomy?type=STATUS`)).data.data as Term[],
  });
  const { data: tags } = useQuery({
    queryKey: ['terms', 'TAG'],
    queryFn: async () => (await api.get(`/taxonomy?type=TAG`)).data.data as Term[],
  });
  const { data: categories } = useQuery({
    queryKey: ['terms', 'CATEGORY'],
    queryFn: async () => (await api.get(`/taxonomy?type=CATEGORY`)).data.data as Term[],
  });

  // Устанавливаем тему фона на main элемент
  useEffect(() => {
    const mainElement = document.querySelector('main');
    if (mainElement) {
      if (value.backgroundTheme === 'auto') {
        // Автоматически определяем тему на основе выбранного типа
        const themeMap: Record<MediaType | 'ALL', string | null> = {
          ALL: null,
          BOOK: 'books',
          COMIC: 'comics',
          ANIME: 'anime',
          MOVIE: 'movies',
        };
        const autoTheme = themeMap[value.type];
        if (autoTheme) {
          mainElement.setAttribute('data-theme', autoTheme);
        } else {
          mainElement.removeAttribute('data-theme');
        }
      } else {
        mainElement.setAttribute('data-theme', value.backgroundTheme);
      }
    }
  }, [value.backgroundTheme, value.type]);

  const set = (patch: Partial<FiltersState>) => onChange({ ...value, ...patch });
  const toggleTerm = (id: string) => {
    const s = new Set(value.termIds);
    s.has(id) ? s.delete(id) : s.add(id);
    set({ termIds: Array.from(s) });
  };

  const types: (MediaType | 'ALL')[] = ['ALL', 'COMIC', 'BOOK', 'ANIME', 'MOVIE'];
  const backgroundThemes = [
    { value: 'auto', label: 'Авто', icon: '🔄' },
    { value: 'books', label: 'Книги', icon: '📚' },
    { value: 'comics', label: 'Комиксы', icon: '💥' },
    { value: 'anime', label: 'Аниме', icon: '🌸' },
    { value: 'movies', label: 'Фильмы', icon: '🎬' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 space-y-4 rounded-3xl border border-white/10 bg-gradient-to-br from-neutral-800/40 via-neutral-900/60 to-black/80 backdrop-blur-xl p-6 shadow-3d"
    >
      {/* Заголовок секции */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold gradient-text">Фильтры и настройки</h2>
        <div className="text-xs text-neutral-400">
          {value.termIds.length > 0 && `${value.termIds.length} терминов выбрано`}
        </div>
      </div>

      {/* Переключатель темы фона */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-white/5 bg-black/20 backdrop-blur-sm p-4"
      >
        <div className="mb-3 flex items-center gap-2">
          <span className="text-sm font-semibold text-neutral-200">Тема фона:</span>
          <span className="text-xs text-neutral-400">Изменяет 3D фон страницы</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {backgroundThemes.map((theme) => (
            <motion.button
              key={theme.value}
              onClick={() =>
                set({ backgroundTheme: theme.value as FiltersState['backgroundTheme'] })
              }
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all backdrop-blur-sm border ${
                value.backgroundTheme === theme.value
                  ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-cyan-400/30 text-cyan-300 shadow-lg'
                  : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <span className="text-base">{theme.icon}</span>
              {theme.label}
              {value.backgroundTheme === theme.value && theme.value === 'auto' && (
                <span className="text-xs opacity-70">
                  ({value.type === 'ALL' ? 'стандарт' : value.type.toLowerCase()})
                </span>
              )}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Типы медиа + поиск */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex flex-wrap items-center gap-3"
      >
        <span className="text-sm font-semibold text-neutral-200">Тип:</span>
        {types.map((t) => (
          <motion.button
            key={t}
            onClick={() => set({ type: t })}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`rounded-xl px-4 py-2 text-sm font-medium ring-1 ring-white/10 transition-all backdrop-blur-sm ${
              value.type === t
                ? 'bg-gradient-to-r from-indigo-500/30 to-purple-500/30 text-white shadow-lg'
                : 'bg-white/5 hover:bg-white/10 text-neutral-300'
            }`}
          >
            {t}
          </motion.button>
        ))}
        <div className="ml-auto">
          <input
            value={value.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Поиск по названию..."
            className="w-full max-w-xs rounded-xl bg-black/40 border border-white/10 px-4 py-2 text-sm backdrop-blur-sm placeholder-neutral-400 focus:border-white/30 focus:ring-2 focus:ring-white/10 transition-all"
          />
        </div>
      </motion.div>

      {/* Режим совпадения и сортировка */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex flex-wrap items-center gap-4"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-neutral-200">Совпадение:</span>
          <motion.button
            onClick={() => set({ filterMode: 'any' })}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 transition-all ${
              value.filterMode === 'any'
                ? 'bg-emerald-500/30 text-emerald-200'
                : 'bg-white/5 hover:bg-white/10 text-neutral-300'
            }`}
          >
            любой
          </motion.button>
          <motion.button
            onClick={() => set({ filterMode: 'all' })}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 transition-all ${
              value.filterMode === 'all'
                ? 'bg-emerald-500/30 text-emerald-200'
                : 'bg-white/5 hover:bg-white/10 text-neutral-300'
            }`}
          >
            все
          </motion.button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-neutral-200">Сортировка:</span>
          <select
            value={value.sort}
            onChange={(e) => set({ sort: e.target.value as FiltersState['sort'] })}
            className="rounded-xl bg-black/40 border border-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur-sm focus:border-white/30 focus:ring-2 focus:ring-white/10 transition-all"
          >
            <option value="updatedAt:desc">Недавно изменённые</option>
            <option value="title:asc">Название A→Z</option>
            <option value="year:desc">Год (новые)</option>
            <option value="rating:desc">Оценка</option>
          </select>
        </div>
      </motion.div>

      {/* Статусы */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="space-y-2"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-neutral-200">Статус:</span>
          <motion.button
            onClick={() => set({ statusTermId: undefined })}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 transition-all ${
              !value.statusTermId
                ? 'bg-blue-500/30 text-blue-200'
                : 'bg-white/5 hover:bg-white/10 text-neutral-300'
            }`}
          >
            Любой
          </motion.button>
        </div>
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {statuses?.map((s, index) => (
              <motion.button
                key={s.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => set({ statusTermId: s.id })}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 transition-all ${
                  value.statusTermId === s.id
                    ? 'bg-blue-500/30 text-blue-200 shadow-lg'
                    : 'bg-white/5 hover:bg-white/10 text-neutral-300'
                }`}
              >
                {s.name}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Категории */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="space-y-2"
      >
        <span className="text-sm font-semibold text-neutral-200">Категории:</span>
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {categories?.map((c, index) => (
              <motion.button
                key={c.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => toggleTerm(c.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 transition-all ${
                  value.termIds.includes(c.id)
                    ? 'bg-orange-500/30 text-orange-200 shadow-lg'
                    : 'bg-white/5 hover:bg-white/10 text-neutral-300'
                }`}
              >
                {c.name}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Теги */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="space-y-2"
      >
        <span className="text-sm font-semibold text-neutral-200">Теги:</span>
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {tags?.map((t, index) => (
              <motion.button
                key={t.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.02 }}
                onClick={() => toggleTerm(t.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 transition-all ${
                  value.termIds.includes(t.id)
                    ? 'bg-green-500/30 text-green-200 shadow-lg'
                    : 'bg-white/5 hover:bg-white/10 text-neutral-300'
                }`}
              >
                {t.name}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
