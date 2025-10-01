'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { api } from '@/lib/api';

export default function NoteEditor({
  onSubmit,
  initialHtml,
  submitLabel = 'Сохранить',
}: {
  onSubmit: (content: string, title?: string) => Promise<void>;
  initialHtml?: string;
  submitLabel?: string;
}) {
  const [title, setTitle] = useState('');

  const editor = useEditor(
    {
      extensions: [StarterKit, Image],
      content: initialHtml || '<p></p>',
      immediatelyRender: false,
    },
    [initialHtml]
  );

  useEffect(() => {
    if (!initialHtml) setTitle('');
  }, [initialHtml]);

  const uploadImage = useCallback(
    async (file: File) => {
      const form = new FormData();
      form.append('file', file);
      const { data } = await api.post('/files/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      let url: string = data?.url || data?.preview;
      const base = (api.defaults?.baseURL || process.env.NEXT_PUBLIC_API_URL || '').replace(
        /\/+$/,
        ''
      );
      if (url?.startsWith('/')) url = `${base}${url}`;
      editor?.chain().focus().setImage({ src: url }).run();
    },
    [editor]
  );

  const onPickFile = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const f = input.files?.[0];
      if (f) uploadImage(f);
    };
    input.click();
  };

  return (
    <div className="rounded-xl border border-white/10 bg-neutral-900">
      <div className="flex items-center gap-2 border-b border-white/10 p-2 text-sm">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Заголовок заметки (необязательно)"
          className="flex-1 rounded-md bg-neutral-800 px-2 py-1 ring-1 ring-white/10 placeholder:text-neutral-500"
        />
        <button onClick={onPickFile} className="rounded-md bg-white/10 px-2 py-1 hover:bg-white/15">
          + Картинка
        </button>
        <button
          onClick={async () => {
            const html = editor?.getHTML() || '';
            await onSubmit(html, title || undefined);
            editor?.commands.setContent('<p></p>');
            setTitle('');
          }}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium hover:bg-indigo-500"
        >
          {submitLabel}
        </button>
      </div>
      <div className="prose prose-invert max-w-none p-3">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
