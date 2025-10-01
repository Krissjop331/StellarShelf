'use client';
import React, { Suspense, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Instance, Instances, OrbitControls, SoftShadows } from '@react-three/drei';
import * as THREE from 'three';

function Books() {
  const count = 420; // общее число «книг»
  const rows = 6; // рядов полок
  const perRow = Math.floor(count / rows);
  const data = useMemo(() => {
    const arr: {
      position: [number, number, number];
      scale: [number, number, number];
      color: string;
    }[] = [];
    const palette = [
      '#f6c177',
      '#9ccfd8',
      '#c4a7e7',
      '#eb6f92',
      '#f6d7b0',
      '#31748f',
      '#ea9a97',
      '#a6e3a1',
    ];
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < perRow; i++) {
        const x = (i - perRow / 2) * 0.25 + Math.random() * 0.02;
        const y = (rows / 2 - r) * 0.45 + Math.random() * 0.01;
        const z = 0;
        const w = 0.16 + Math.random() * 0.05; // толщина
        const h = 0.35 + Math.random() * 0.25; // высота
        const d = 0.06 + Math.random() * 0.04; // глубина
        const color = palette[Math.floor(Math.random() * palette.length)];
        arr.push({ position: [x, y, z], scale: [w, h, d], color });
      }
    }
    return arr;
  }, []);

  useFrame(({ clock, camera }) => {
    // лёгкая «дрожь воздуха» + параллакс
    const t = clock.getElapsedTime();
    camera.position.x = Math.sin(t * 0.1) * 0.4;
    camera.position.y = 0.2 + Math.sin(t * 0.13) * 0.08;
    camera.position.z = 3.2;
    camera.lookAt(0, 0, 0);
  });

  return (
    <Instances limit={data.length}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.6} metalness={0.05} />
      {data.map((b, idx) => (
        <Instance key={idx} position={b.position} scale={b.scale} color={b.color} />
      ))}
    </Instances>
  );
}

export default function LibraryHero() {
  // уважение к пользователю: на системной настройке «уменьшить анимации» — не рендерим 3D
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return (
      <div className="h-[220px] w-full rounded-2xl bg-[radial-gradient(1200px_400px_at_50%_-20%,rgba(99,102,241,.25),transparent)]" />
    );
  }

  return (
    <div className="relative h-[300px] w-full overflow-hidden rounded-2xl ring-1 ring-white/10">
      <Canvas camera={{ position: [0, 0.2, 3.2], fov: 45 }} dpr={[1, 2]}>
        <color attach="background" args={['#0a0a0b']} />
        <SoftShadows size={12} samples={8} focus={0.5} />
        <ambientLight intensity={0.6} />
        <directionalLight intensity={0.8} position={[2, 2.5, 2]} castShadow />
        <Suspense fallback={null}>
          <Books />
          <Environment preset="studio" />
        </Suspense>
        {/* OrbitControls можно отключить, но удобно «осмотреть» сцену во время разработки */}
        {/* <OrbitControls enablePan={false} enableZoom={false} /> */}
      </Canvas>

      {/* стеклянная карточка поверх */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
      <div className="absolute bottom-3 left-3 rounded-xl bg-white/5 px-3 py-2 text-sm backdrop-blur-md ring-1 ring-white/10">
        Ваша библиотека — красиво и объёмно
      </div>
    </div>
  );
}
