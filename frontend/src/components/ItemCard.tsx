/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { motion } from 'framer-motion';
import { useRef, useState } from 'react';
import Tilt from '@/components/Tilt';
import { Item } from '@/lib/types';

export default function ItemCard({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${px * 100}%`);
    el.style.setProperty('--my', `${py * 100}%`);

    // 3D эффект параллакса для внутренних элементов
    const centerX = px - 0.5;
    const centerY = py - 0.5;

    el.style.setProperty('--rx', `${centerY * -10}deg`);
    el.style.setProperty('--ry', `${centerX * 15}deg`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    setIsHovered(false);
  };

  return (
    <div className="group/card relative">
      {/* Внешнее свечение */}
      <div className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-cyan-400/20 via-purple-400/20 to-pink-400/20 blur-lg opacity-0 transition-opacity duration-500 group-hover/card:opacity-100" />

      {/* Основная граница с анимированным градиентом */}
      <div className="animated-border p-[2px] rounded-2xl relative overflow-hidden">
        {/* Animated border shimmer */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] transition-transform duration-1000 group-hover/card:translate-x-[100%] skew-x-12" />

        <Tilt>
          <motion.button
            initial={{ rotateX: 0, rotateY: 0 }}
            whileHover={{
              scale: 1.02,
              z: 50,
              transition: { duration: 0.3 },
            }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpen}
            onMouseMove={onMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={onLeave}
            className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-800/90 via-neutral-900/95 to-black/90 ring-1 ring-white/5 backdrop-blur-sm"
            style={{
              transform: 'perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
              transformStyle: 'preserve-3d',
            }}
            ref={ref}
          >
            {/* Основной контейнер изображения */}
            <div className="relative aspect-[3/4] w-full overflow-hidden">
              {/* Изображение обложки */}
              <motion.img
                src={item.coverUrl || 'https://placehold.co/600x800?text=No+Cover'}
                alt={item.title}
                className="h-full w-full object-cover"
                style={{
                  transform: 'translateZ(20px)',
                }}
                whileHover={{
                  scale: 1.05,
                  transition: { duration: 0.6, ease: 'easeOut' },
                }}
              />

              {/* Голографический эффект */}
              <div
                className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-30"
                style={{
                  background: `
                    linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%),
                    linear-gradient(-45deg, rgba(0,255,255,0.1) 0%, transparent 25%, transparent 75%, rgba(255,0,255,0.1) 100%)
                  `,
                  transform: 'translateZ(30px)',
                  mixBlendMode: 'overlay',
                }}
              />

              {/* Цветные отражения по краям */}
              <div
                className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-60"
                style={{
                  background: `
                    radial-gradient(circle at 20% 20%, rgba(34, 211, 238, 0.3) 0%, transparent 50%),
                    radial-gradient(circle at 80% 80%, rgba(167, 139, 250, 0.3) 0%, transparent 50%),
                    radial-gradient(circle at 50% 50%, rgba(244, 114, 182, 0.2) 0%, transparent 70%)
                  `,
                  transform: 'translateZ(25px)',
                  mixBlendMode: 'screen',
                }}
              />

              {/* Динамический cursor spotlight */}
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(400px 300px at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.15) 0%, transparent 60%)`,
                  transform: 'translateZ(35px)',
                  mixBlendMode: 'overlay',
                }}
              />
            </div>

            {/* Градиентная вуаль для читаемости текста */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              style={{ transform: 'translateZ(15px)' }}
            />

            {/* Рейтинг */}
            {typeof (item as any).rating === 'number' && (
              <motion.div
                className="absolute right-3 top-3 z-20 rounded-lg bg-black/70 backdrop-blur-sm px-2 py-1 text-xs font-medium shadow-lg border border-white/10"
                style={{ transform: 'translateZ(40px)' }}
                whileHover={{ scale: 1.1, backgroundColor: 'rgba(0,0,0,0.9)' }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-yellow-400">★</span>
                <span className="ml-1">{(item as any).rating}</span>
              </motion.div>
            )}

            {/* Статусный индикатор */}
            {(item as any).status && (
              <motion.div
                className="absolute left-3 top-3 z-20"
                style={{ transform: 'translateZ(40px)' }}
                whileHover={{ scale: 1.05 }}
              >
                <div className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-1 text-[10px] font-medium text-emerald-300 backdrop-blur-sm">
                  {(item as any).status}
                </div>
              </motion.div>
            )}

            {/* 3D текстовая область */}
            <motion.div
              className="absolute inset-x-0 bottom-0 p-4"
              style={{ transform: 'translateZ(30px)' }}
            >
              {/* Type badge */}
              <motion.div
                className="mb-2 inline-block rounded-md bg-gradient-to-r from-cyan-500/20 to-purple-500/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-cyan-300 backdrop-blur-sm border border-white/10"
                whileHover={{
                  scale: 1.05,
                  backgroundColor: 'rgba(34, 211, 238, 0.3)',
                }}
              >
                {item.type}
              </motion.div>

              {/* Заголовок с 3D эффектом */}
              <motion.h3
                className="line-clamp-2 text-left text-base font-bold text-white drop-shadow-lg"
                style={{
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8), 0 0 10px rgba(255,255,255,0.1)',
                }}
                whileHover={{
                  scale: 1.02,
                  transition: { duration: 0.2 },
                }}
              >
                {item.title}
              </motion.h3>

              {/* Дополнительная информация */}
              {(item as any).author && (
                <motion.p
                  className="mt-1 text-xs text-gray-400 font-medium"
                  style={{ transform: 'translateZ(5px)' }}
                >
                  {(item as any).author}
                </motion.p>
              )}
            </motion.div>

            {/* Particle effect on hover */}
            {isHovered && (
              <div className="absolute inset-0 pointer-events-none">
                {Array.from({ length: 8 }, (_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-cyan-400 rounded-full"
                    initial={{
                      x: '50%',
                      y: '50%',
                      opacity: 0,
                    }}
                    animate={{
                      x: `${50 + (Math.random() - 0.5) * 100}%`,
                      y: `${50 + (Math.random() - 0.5) * 100}%`,
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                    style={{ transform: 'translateZ(50px)' }}
                  />
                ))}
              </div>
            )}

            {/* Inner glow pulse */}
            <div
              className="pointer-events-none absolute -inset-[1px] rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background:
                  'linear-gradient(45deg, rgba(34, 211, 238, 0.1), rgba(167, 139, 250, 0.1), rgba(244, 114, 182, 0.1))',
                filter: 'blur(1px)',
                transform: 'translateZ(10px)',
              }}
            />
          </motion.button>
        </Tilt>
      </div>
    </div>
  );
}
