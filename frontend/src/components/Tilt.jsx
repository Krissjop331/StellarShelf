'use client';
import React, { useRef } from 'react';

export default function Tilt({ children, max = 10, glare = true }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (py - 0.5) * max * -1;
    const ry = (px - 0.5) * max;
    el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
    if (glare) {
      el.style.setProperty('--gx', `${px * 100}%`);
      el.style.setProperty('--gy', `${py * 100}%`);
    }
  };
  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0)';
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="relative will-change-transform transition-transform duration-150"
      style={{ transformStyle: 'preserve-3d' }}
      ref={ref}
    >
      {children}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(320px 220px at var(--gx,50%) var(--gy,50%), rgba(255,255,255,0.25), transparent 60%)',
          mixBlendMode: 'overlay',
        }}
      />
    </div>
  );
}
