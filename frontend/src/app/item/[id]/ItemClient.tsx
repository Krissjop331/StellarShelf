'use client';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { Item, Note, ComicProgress } from '@/lib/types';
import Cover from '@/components/Cover';
import StatusTagsPanel from '@/components/StatusTagsPanel';
import InlineTermCreator from '@/components/InlineTermCreator';
import BulkTermsDialog from '@/components/BulkTermsDialog';
import { toast } from '@/components/toast';
import ConfirmModal from '@/components/ConfirmModal';
import Rating from '@/components/Rating';

const NoteEditor = dynamic(() => import('@/components/NoteEditor'), { ssr: false });

export default function ItemClient({ id }: { id: string }) {
  const [bulkOpen, setBulkOpen] = useState(false);
  const qc = useQueryClient();
  const { data: item } = useQuery({
    queryKey: ['item', id],
    queryFn: async () => (await api.get(`/items/${id}`)).data.data as Item,
  });
  const { data: notes } = useQuery({
    queryKey: ['notes', id],
    queryFn: async () => (await api.get(`/notes?itemId=${id}`)).data.data as Note[],
  });
  const { data: progress } = useQuery({
    queryKey: ['comic-progress', id],
    queryFn: async () =>
      (await api.get(`/comic-progress?itemId=${id}`)).data.data as ComicProgress[],
    enabled: !!item && item.type === 'COMIC',
  });

  const setRating = useMutation({
    mutationFn: async (r: number | null) => (await api.patch(`/items/${id}`, { rating: r })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['item', id] });
      toast('Оценка обновлена', 'success');
    },
    onError: () => toast('Не удалось обновить оценку', 'error'),
  });

  const createNote = useMutation({
    mutationFn: async ({ content, title }: { content: string; title?: string }) =>
      (await api.post('/notes', { itemId: id, content, title })).data.data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notes', id] });
      toast('Заметка создана', 'success');
    },
    onError: () => toast('Не удалось создать заметку', 'error'),
  });

  const deleteNote = useMutation({
    mutationFn: async (noteId: string) => (await api.delete(`/notes/${noteId}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notes', id] });
      toast('Заметка удалена', 'success');
    },
    onError: () => toast('Не удалось удалить заметку', 'error'),
  });

  const updateNote = useMutation({
    mutationFn: async ({
      noteId,
      content,
      title,
    }: {
      noteId: string;
      content?: string;
      title?: string;
    }) => (await api.patch(`/notes/${noteId}`, { content, title })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notes', id] });
      toast('Заметка сохранена', 'success');
    },
    onError: () => toast('Не удалось сохранить заметку', 'error'),
  });

  const addProgress = useMutation({
    mutationFn: async (payload: { volume?: number; chapter?: number; note?: string }) =>
      (await api.post('/comic-progress', { itemId: id, ...payload })).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comic-progress', id] }),
  });

  const last = progress?.[0];
  const [vol, setVol] = useState<number | ''>('');
  const [chap, setChap] = useState<number | ''>('');
  const volRef = useRef<HTMLInputElement>(null);
  const chapRef = useRef<HTMLInputElement>(null);

  // Hotkeys: n — scroll to new note, p — focus progress
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target && (e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        document
          .getElementById('new-note')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (e.key.toLowerCase() === 'p' && item?.type === 'COMIC') {
        e.preventDefault();
        (chapRef.current || volRef.current)?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item?.type]);

  return (
    <main
      className="mx-auto max-w-6xl p-4 perspective-container"
      data-theme={
        item?.type === 'BOOK'
          ? 'books'
          : item?.type === 'COMIC'
          ? 'comics'
          : item?.type === 'ANIME'
          ? 'anime'
          : item?.type === 'MOVIE'
          ? 'movies'
          : undefined
      }
    >
      <AnimatePresence>
        {item && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            {/* Основная карточка с информацией */}
            <div className="enhanced-glow rounded-3xl border border-white/10 bg-gradient-to-br from-neutral-800/40 via-neutral-900/60 to-black/80 backdrop-blur-xl p-6 shadow-3d">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[min-content,1fr]">
                {/* 3D обложка */}
                <motion.div
                  className="flex items-start justify-center lg:justify-start"
                  whileHover={{ rotateY: 5, rotateX: -2 }}
                  transition={{ duration: 0.3 }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <Cover
                    src={item.coverUrl ?? undefined}
                    alt={item.title}
                    widthClass="w-[180px] sm:w-[240px]"
                  />
                </motion.div>

                {/* Информационная панель */}
                <div className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <h1 className="gradient-text text-3xl font-bold tracking-tight mb-2">
                      {item.title}
                    </h1>
                    {item.originalTitle && (
                      <div className="text-lg text-neutral-400 font-medium">
                        {item.originalTitle}
                      </div>
                    )}
                  </motion.div>

                  {item.description && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="rounded-2xl border border-white/5 bg-black/20 backdrop-blur-sm p-4"
                    >
                      <p className="text-neutral-200 leading-relaxed">{item.description}</p>
                    </motion.div>
                  )}

                  {/* Рейтинг в красивом контейнере */}
                  <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="holographic-border rounded-2xl p-4"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-neutral-300">Оценка:</span>
                      <Rating
                        value={item?.rating ?? 0}
                        onChange={(v) => setRating.mutate(v)}
                        size="md"
                      />
                      {item?.rating != null && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setRating.mutate(null)}
                          className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/20 transition-all backdrop-blur-sm border border-white/10"
                        >
                          Сброс
                        </motion.button>
                      )}
                    </div>
                  </motion.section>
                </div>
              </div>
            </div>

            {/* Progress для комиксов */}
            {item.type === 'COMIC' && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-br from-orange-500/10 via-red-500/10 to-yellow-500/10 backdrop-blur-xl p-6 shadow-3d"
              >
                <h3 className="mb-4 text-lg font-bold gradient-text">Прогресс чтения</h3>
                {last ? (
                  <div className="mb-4 rounded-xl border border-white/5 bg-black/20 p-3">
                    <div className="text-sm text-neutral-200">
                      Последнее: {last.volume ? `Том ${last.volume}` : ''}{' '}
                      {last.chapter ? `Глава ${last.chapter}` : ''}
                      <span className="text-neutral-400 ml-2">
                        · {new Date(last.at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4 text-sm text-neutral-400">Пока нет записей</div>
                )}

                <form
                  className="flex flex-wrap items-end gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    addProgress.mutate({
                      volume: vol === '' ? undefined : Number(vol),
                      chapter: chap === '' ? undefined : Number(chap),
                    });
                  }}
                >
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-neutral-300">Том</label>
                    <input
                      ref={volRef}
                      value={vol}
                      onChange={(e) => setVol(e.target.value === '' ? '' : Number(e.target.value))}
                      type="number"
                      className="w-20 rounded-xl bg-black/40 border border-white/10 p-2 text-sm backdrop-blur-sm focus:border-white/30 focus:ring-2 focus:ring-white/10 transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-neutral-300">Глава</label>
                    <input
                      ref={chapRef}
                      value={chap}
                      onChange={(e) => setChap(e.target.value === '' ? '' : Number(e.target.value))}
                      type="number"
                      className="w-24 rounded-xl bg-black/40 border border-white/10 p-2 text-sm backdrop-blur-sm focus:border-white/30 focus:ring-2 focus:ring-white/10 transition-all"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 text-sm font-semibold shadow-lg hover:shadow-xl transition-all transform-gpu"
                  >
                    Сохранить
                  </motion.button>
                </form>
              </motion.section>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Панель статусов и тегов */}
      {item && <StatusTagsPanel item={item} />}

      {/* Создатель терминов */}
      {item && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-6"
        >
          <InlineTermCreator itemId={id} />
          <div className="mt-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setBulkOpen(true)}
              className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20 transition-all shadow-3d-hover"
            >
              Управлять терминами…
            </motion.button>
          </div>
          {item && (
            <BulkTermsDialog item={item} open={bulkOpen} onClose={() => setBulkOpen(false)} />
          )}
        </motion.div>
      )}

      {/* Секция заметок */}
      <motion.section
        id="new-note"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-8 mb-8"
      >
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 backdrop-blur-xl p-6 shadow-3d">
          <h2 className="mb-4 text-xl font-bold gradient-text">Новая заметка</h2>
          <NoteEditor
            onSubmit={async (content, title) => {
              await createNote.mutateAsync({ content, title });
            }}
          />
        </div>
      </motion.section>

      {/* Список заметок */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <h2 className="mb-6 text-xl font-bold gradient-text">Заметки</h2>
        <div className="flex flex-col gap-6">
          <AnimatePresence>
            {notes?.map((n, index) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ delay: index * 0.1 }}
              >
                <NoteCard
                  note={n}
                  onDelete={() => deleteNote.mutate(n.id)}
                  onSave={(html, title) =>
                    updateNote.mutateAsync({ noteId: n.id, content: html, title })
                  }
                />
              </motion.div>
            ))}
          </AnimatePresence>

          {!notes?.length && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-neutral-400 py-8"
            >
              Пока нет заметок
            </motion.div>
          )}
        </div>
      </motion.section>
    </main>
  );
}

function NoteCard({
  note,
  onDelete,
  onSave,
}: {
  note: Note;
  onDelete: () => void;
  onSave: (html: string, title?: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="rounded-3xl border border-white/10 bg-gradient-to-br from-neutral-800/40 via-neutral-900/60 to-black/80 backdrop-blur-xl p-6 shadow-3d-hover transform-gpu"
    >
      <div className="mb-4 flex items-start justify-between">
        {note.title && <h3 className="text-lg font-semibold text-white">{note.title}</h3>}
        <div className="flex gap-2">
          {!editing && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setEditing(true)}
              className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/20 transition-all"
            >
              Редактировать
            </motion.button>
          )}
          {editing && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setEditing(false)}
              className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/20 transition-all"
            >
              Отмена
            </motion.button>
          )}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setConfirm(true)}
            className="rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-3 py-1.5 text-xs font-medium shadow-lg hover:shadow-xl transition-all"
          >
            Удалить
          </motion.button>
        </div>
      </div>

      {!editing ? (
        <div
          className="prose prose-invert max-w-none prose-headings:text-white prose-p:text-neutral-200 prose-a:text-cyan-400 prose-strong:text-white"
          dangerouslySetInnerHTML={{ __html: note.content }}
        />
      ) : (
        <NoteEditor
          initialHtml={note.content}
          submitLabel="Сохранить"
          onSubmit={async (html, title) => {
            await onSave(html, title);
            setEditing(false);
          }}
        />
      )}

      {note.images?.length ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4"
        >
          {note.images.map((img, index) => (
            <motion.img
              key={img.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, zIndex: 10 }}
              src={img.url}
              alt=""
              className="h-32 w-full rounded-xl object-cover shadow-lg border border-white/10 cursor-pointer transition-all transform-gpu"
            />
          ))}
        </motion.div>
      ) : null}

      <ConfirmModal
        open={confirm}
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          onDelete();
        }}
        description="Заметка будет удалена безвозвратно."
      />
    </motion.article>
  );
}
