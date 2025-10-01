/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

export type ToastKind = 'success' | 'error' | 'info';

function toText(input: any): string {
  if (input == null) return 'Ошибка';
  if (typeof input === 'string') return input;
  if (typeof input === 'number' || typeof input === 'boolean') return String(input);
  if (typeof input === 'object') {
    const e: any = input;
    return (
      e?.error?.message ??
      e?.message ??
      e?.error ??
      e?.response?.data?.error?.message ??
      e?.response?.data?.message ??
      JSON.stringify(e)
    );
  }
  try {
    return String(input);
  } catch {
    return 'Ошибка';
  }
}

export function toast(message: any, kind: ToastKind = 'info') {
  if (typeof window === 'undefined') return;
  const text = toText(message);
  window.dispatchEvent(
    new CustomEvent('app:toast', { detail: { id: crypto.randomUUID(), message: text, kind } })
  );
}
