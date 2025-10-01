'use client';
import { useMemo } from 'react';

type Props = {
  value?: number | null;
  onChange: (v: number) => void;
  max?: number;
  size?: 'sm' | 'md';
};
export default function Rating({ value = 0, onChange, max = 10, size = 'sm' }: Props) {
  const arr = useMemo(() => Array.from({ length: max }, (_, i) => i + 1), [max]);
  const cls = size === 'md' ? 'text-xl' : 'text-base';
  return (
    <div className={`inline-flex select-none items-center gap-0.5 ${cls}`}>
      {arr.map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`Оценка ${n}`}
          className={`leading-none transition-opacity ${
            n <= (value || 0) ? 'opacity-100' : 'opacity-40'
          } hover:opacity-100`}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
