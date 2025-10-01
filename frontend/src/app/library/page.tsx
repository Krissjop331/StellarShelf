'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { Item, Paginated } from '@/lib/types';
import ItemCard from '@/components/ItemCard';
import LibraryFilters, { FiltersState } from '@/components/LibraryFilters';
import dynamic from 'next/dynamic';

const LibraryHero = dynamic(() => import('@/components/Three/LibraryHero'), { ssr: false });

function useIntersection(ref: React.RefObject<Element>, enabled = true) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!enabled || !ref.current) return;
    const ob = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    ob.observe(ref.current);
    return () => ob.disconnect();
  }, [ref, enabled]);
  return inView;
}

export default function LibraryPage() {
  const [filters, setFilters] = useState<FiltersState>({
    type: 'ALL',
    q: '',
    termIds: [],
    statusTermId: undefined,
    filterMode: 'any',
    sort: 'updatedAt:desc',
    backgroundTheme: 'auto', // добавляем новое поле
  });

  const queryStringBase = useMemo(() => {
    const p = new URLSearchParams();
    if (filters.type !== 'ALL') p.set('type', filters.type);
    if (filters.q) p.set('q', filters.q);
    if (filters.statusTermId) p.set('statusTermId', filters.statusTermId);
    if (filters.termIds.length) p.set('termIds', filters.termIds.join(','));
    p.set('filterMode', filters.filterMode);
    p.set('sort', filters.sort);
    // backgroundTheme не добавляем в API запрос, он только для UI
    return p.toString();
  }, [filters]);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = useInfiniteQuery({
    queryKey: ['items', queryStringBase],
    queryFn: async ({ pageParam = 1 }) => {
      const qs = queryStringBase
        ? `${queryStringBase}&page=${pageParam}&limit=24`
        : `page=${pageParam}&limit=24`;
      const res = await api.get(`/items?${qs}`);
      return res.data.data as Paginated<Item>;
    },
    getNextPageParam: (lastPage) =>
      lastPage.meta.page < lastPage.meta.pages ? lastPage.meta.page + 1 : undefined,
    initialPageParam: 1,
  });

  const sentinelRef = useRef<HTMLDivElement>(null);
  const inView = useIntersection(sentinelRef, !!hasNextPage);
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const items = (data?.pages || []).flatMap((p) => p.items);

  return (
    <main className="mx-auto max-w-7xl p-4 perspective-container">
      {/* Hero секция */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-6 theme-accent-grid rounded-3xl p-1"
      >
        <LibraryHero />
      </motion.div>

      {/* Заголовок и кнопка добавления */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-6 flex items-center justify-between"
      >
        <h1 className="text-2xl font-bold gradient-text">Моя библиотека</h1>
        <motion.a
          href="/new"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-4 py-2 text-sm font-semibold shadow-lg hover:shadow-xl transition-all transform-gpu"
        >
          Добавить тайтл
        </motion.a>
      </motion.div>

      {/* Фильтры */}
      <LibraryFilters value={filters} onChange={setFilters} />

      {/* Сетка карточек */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mb-8"
      >
        {status === 'pending' && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="h-[320px] animate-pulse rounded-2xl bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-sm border border-white/10"
              />
            ))}
          </div>
        )}

        {status !== 'pending' && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            <AnimatePresence>
              {items.map((it, index) => (
                <motion.div
                  key={it.id}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  transition={{
                    delay: index * 0.05,
                    duration: 0.3,
                    ease: 'easeOut',
                  }}
                  className="float-y"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <ItemCard item={it} onOpen={() => (window.location.href = `/item/${it.id}`)} />
                </motion.div>
              ))}
            </AnimatePresence>

            {!items.length && status === 'success' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="col-span-full rounded-3xl border border-white/10 bg-gradient-to-br from-neutral-800/40 via-neutral-900/60 to-black/80 backdrop-blur-xl p-8 text-center shadow-3d"
              >
                <div className="text-4xl mb-4">📚</div>
                <h3 className="text-lg font-semibold text-white mb-2">Ничего не найдено</h3>
                <p className="text-neutral-400">
                  Попробуйте изменить фильтры или добавить новые тайтлы
                </p>
              </motion.div>
            )}
          </div>
        )}
      </motion.div>

      {/* Индикатор бесконечной прокрутки */}
      {hasNextPage && (
        <motion.div
          ref={sentinelRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-8 text-center"
        >
          {isFetchingNextPage ? (
            <div className="flex items-center justify-center gap-3">
              <div
                className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"
                style={{ animationDelay: '0ms' }}
              />
              <div
                className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                style={{ animationDelay: '150ms' }}
              />
              <div
                className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"
                style={{ animationDelay: '300ms' }}
              />
              <span className="ml-2 text-sm text-neutral-400">Загрузка...</span>
            </div>
          ) : (
            <div className="text-xs text-neutral-500">Прокрутите ниже, чтобы загрузить ещё</div>
          )}
        </motion.div>
      )}
    </main>
  );
}
