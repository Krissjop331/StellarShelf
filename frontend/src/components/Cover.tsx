'use client';
import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

export default function Cover({
  src,
  alt,
  widthClass = 'w-[160px] sm:w-[220px]',
  children,
}: {
  src?: string | null;
  alt: string;
  widthClass?: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;

    const centerX = px - 0.5;
    const centerY = py - 0.5;

    el.style.setProperty('--rx', `${centerY * -15}deg`);
    el.style.setProperty('--ry', `${centerX * 20}deg`);
    el.style.setProperty('--mx', `${px * 100}%`);
    el.style.setProperty('--my', `${py * 100}%`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div className="relative perspective-container">
      {/* Внешнее свечение */}
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-cyan-400/10 via-purple-400/10 to-pink-400/10 blur-2xl opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

      <motion.div
        ref={ref}
        className={`${widthClass} aspect-[3/4] relative overflow-hidden rounded-2xl ring-1 ring-white/20 bg-neutral-800 shadow-3d transform-gpu group`}
        style={{
          transform: 'perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
          transformStyle: 'preserve-3d',
        }}
        onMouseMove={onMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          onLeave();
          setIsHovered(false);
        }}
        whileHover={{
          scale: 1.02,
          transition: { duration: 0.3 },
        }}
      >
        {/* Основное изображение */}
        {src ? (
          <motion.img
            src={src}
            alt={alt}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ transform: 'translateZ(10px)' }}
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.6 }}
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center text-sm text-neutral-400 font-medium"
            style={{ transform: 'translateZ(10px)' }}
          >
            no cover
          </div>
        )}

        {/* Голографический слой */}
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-40"
          style={{
            background: `
              linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%),
              linear-gradient(-45deg, rgba(0,255,255,0.15) 0%, transparent 25%, transparent 75%, rgba(255,0,255,0.15) 100%)
            `,
            transform: 'translateZ(20px)',
            mixBlendMode: 'overlay',
          }}
        />

        {/* Цветные отражения */}
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-70"
          style={{
            background: `
              radial-gradient(circle at 25% 25%, rgba(34, 211, 238, 0.4) 0%, transparent 50%),
              radial-gradient(circle at 75% 75%, rgba(167, 139, 250, 0.4) 0%, transparent 50%),
              radial-gradient(circle at 50% 50%, rgba(244, 114, 182, 0.3) 0%, transparent 70%)
            `,
            transform: 'translateZ(15px)',
            mixBlendMode: 'screen',
          }}
        />

        {/* Cursor spotlight */}
        <div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          style={{
            background: `radial-gradient(300px 200px at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.2) 0%, transparent 60%)`,
            transform: 'translateZ(25px)',
            mixBlendMode: 'overlay',
          }}
        />

        {/* Блики по краям */}
        <div
          className="absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'linear-gradient(45deg, rgba(255,255,255,0.1) 0%, transparent 20%, transparent 80%, rgba(255,255,255,0.1) 100%)',
            transform: 'translateZ(30px)',
          }}
        />

        {/* Animated border */}
        <div
          className="absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `conic-gradient(
              from 180deg at 50% 50%, 
              rgba(34, 211, 238, 0.8) 0deg, 
              rgba(167, 139, 250, 0.8) 120deg, 
              rgba(244, 114, 182, 0.8) 240deg,
              rgba(34, 211, 238, 0.8) 360deg
            )`,
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'xor',
            padding: '2px',
            transform: 'translateZ(35px)',
            animation: 'border-spin 3s linear infinite',
          }}
        />

        {/* Particle effects */}
        {isHovered && (
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 12 }, (_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 rounded-full"
                style={{
                  background: i % 3 === 0 ? '#22d3ee' : i % 3 === 1 ? '#a78bfa' : '#f472b6',
                  transform: 'translateZ(40px)',
                }}
                initial={{
                  x: '50%',
                  y: '50%',
                  opacity: 0,
                  scale: 0,
                }}
                animate={{
                  x: `${50 + (Math.random() - 0.5) * 80}%`,
                  y: `${50 + (Math.random() - 0.5) * 80}%`,
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.15,
                  ease: 'easeOut',
                }}
              />
            ))}
          </div>
        )}

        {/* 3D рамка эффект */}
        <div
          className="absolute inset-0 rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            boxShadow: `
              inset 0 1px 0 rgba(255, 255, 255, 0.2),
              inset 0 -1px 0 rgba(0, 0, 0, 0.3),
              inset 1px 0 0 rgba(255, 255, 255, 0.1),
              inset -1px 0 0 rgba(0, 0, 0, 0.2)
            `,
            transform: 'translateZ(5px)',
          }}
        />

        {children && <div style={{ transform: 'translateZ(50px)' }}>{children}</div>}
      </motion.div>
    </div>
  );
}
