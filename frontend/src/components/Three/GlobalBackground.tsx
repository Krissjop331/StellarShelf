/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

function useCurrentTheme(): 'anime' | 'comics' | 'books' | 'movies' | 'any' {
  const [theme, setTheme] = useState<'anime' | 'comics' | 'books' | 'movies' | 'any'>('any');
  useEffect(() => {
    const pick = () => {
      const el = document.querySelector('main');
      const t = (el?.getAttribute('data-theme') || 'any') as any;
      setTheme(t);
    };
    pick();
    const ob = new MutationObserver(pick);
    const root = document.querySelector('main');
    if (root) ob.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => ob.disconnect();
  }, []);
  return theme;
}

/** ======= УЛУЧШЕННЫЙ АНИМЕ ФОН ======= */
function EnhancedSakuraPetals({ count = 200 }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 25,
        y: Math.random() * 12 + 2,
        z: (Math.random() - 0.5) * 12 - 4,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        s: 0.1 + Math.random() * 0.3,
        v: 0.1 + Math.random() * 0.3,
        spin: 0.15 + Math.random() * 0.5,
        wobble: Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
      })),
    [count]
  );

  useFrame((state, dt) => {
    if (!mesh.current) return;
    const time = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      const p = seeds[i];
      p.y -= p.v * dt;
      p.ry += p.spin * dt;
      p.rz += p.spin * 0.5 * dt;

      // Добавляем wobble эффект для более естественного движения
      p.x += Math.sin(time * 0.5 + p.phase) * p.wobble;

      if (p.y < -3) {
        p.y = 12 + Math.random() * 4;
        p.x = (Math.random() - 0.5) * 25;
        p.z = (Math.random() - 0.5) * 12 - 4;
      }

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.set(p.s, p.s, p.s);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  // Создаем форму лепестка с помощью кастомной геометрии
  const petalGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.5);
    shape.bezierCurveTo(0.5, -0.3, 0.8, 0.1, 0.4, 0.5);
    shape.bezierCurveTo(0.2, 0.3, -0.2, 0.3, -0.4, 0.5);
    shape.bezierCurveTo(-0.8, 0.1, -0.5, -0.3, 0, -0.5);

    const geometry = new THREE.ShapeGeometry(shape);
    return geometry;
  }, []);

  return (
    <instancedMesh ref={mesh} args={[undefined as any, undefined as any, count]}>
      <primitive object={petalGeometry} />
      <meshStandardMaterial
        color="#ffb3d1"
        emissive="#ff4d9f"
        emissiveIntensity={0.2}
        roughness={0.7}
        metalness={0.1}
        side={THREE.DoubleSide}
        transparent
        opacity={0.8}
      />
    </instancedMesh>
  );
}

// Floating orbs для магической атмосферы
function MagicalOrbs({ count = 12 }) {
  const meshes = useRef<THREE.Group>(null);
  const orbs = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: Math.random() * 8 + 1,
        z: (Math.random() - 0.5) * 10 - 2,
        speed: 0.1 + Math.random() * 0.2,
        radius: 0.05 + Math.random() * 0.15,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.5 ? '#22d3ee' : '#a78bfa',
      })),
    [count]
  );

  useFrame((state) => {
    if (!meshes.current) return;
    const time = state.clock.elapsedTime;

    meshes.current.children.forEach((orb, i) => {
      const o = orbs[i];
      orb.position.y = o.y + Math.sin(time * o.speed + o.phase) * 2;
      orb.position.x = o.x + Math.cos(time * o.speed * 0.7 + o.phase) * 1.5;

      // Пульсация
      const scale = 1 + Math.sin(time * 2 + o.phase) * 0.3;
      orb.scale.setScalar(scale);
    });
  });

  return (
    <group ref={meshes}>
      {orbs.map((orb, i) => (
        <mesh key={i} position={[orb.x, orb.y, orb.z]}>
          <sphereGeometry args={[orb.radius, 16, 16]} />
          <meshStandardMaterial
            color={orb.color}
            emissive={orb.color}
            emissiveIntensity={0.5}
            transparent
            opacity={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

// Энергетические линии
function EnergyLines() {
  const lineRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!lineRef.current) return;
    lineRef.current.rotation.y = state.clock.elapsedTime * 0.1;
  });

  const lines = useMemo(() => {
    const lineCount = 8;
    const lines = [];

    for (let i = 0; i < lineCount; i++) {
      const angle = (i / lineCount) * Math.PI * 2;
      const radius = 15;
      const points = [];

      for (let j = 0; j <= 20; j++) {
        const t = j / 20;
        const x = Math.cos(angle) * radius * (1 - t * 0.3);
        const z = Math.sin(angle) * radius * (1 - t * 0.3);
        const y = -5 + t * 15 + Math.sin(t * Math.PI * 3) * 0.5;
        points.push(new THREE.Vector3(x, y, z));
      }

      lines.push(points);
    }

    return lines;
  }, []);

  return (
    <group ref={lineRef}>
      {lines.map((points, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[new Float32Array(points.flatMap((p) => [p.x, p.y, p.z])), 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#22d3ee" transparent opacity={0.15} />
        </line>
      ))}
    </group>
  );
}

function AnimeBackdrop() {
  return (
    <group>
      {/* Основной градиентный фон */}
      <mesh position={[0, -1, -8]}>
        <planeGeometry args={[40, 20]} />
        <meshBasicMaterial color="#0a0d1a" transparent opacity={0.8} />
      </mesh>

      {/* Вторичный слой с градиентом */}
      <mesh position={[0, 2, -6]}>
        <planeGeometry args={[35, 15]} />
        <meshBasicMaterial color="#1a0b2e" transparent opacity={0.4} />
      </mesh>

      {/* Освещение */}
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 3, 3]} intensity={1.2} color={'#22d3ee'} decay={2} />
      <pointLight position={[-5, 2, 2]} intensity={0.8} color={'#a78bfa'} decay={2} />
      <pointLight position={[5, 1, 2]} intensity={0.6} color={'#ff7ab3'} decay={2} />

      {/* Компоненты */}
      <EnhancedSakuraPetals count={180} />
      <MagicalOrbs count={15} />
      <EnergyLines />
    </group>
  );
}

/** ======= УЛУЧШЕННЫЙ КОМИКС ФОН ======= */
function ComicEffects() {
  const explosionRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!explosionRef.current) return;
    explosionRef.current.rotation.z = state.clock.elapsedTime * 0.1;
  });

  return (
    <group ref={explosionRef}>
      {/* Comic-style burst lines */}
      {Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        return (
          <mesh key={i} position={[0, 0, -5]} rotation={[0, 0, angle]}>
            <planeGeometry args={[0.05, 8]} />
            <meshBasicMaterial color="#ef4444" transparent opacity={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

function ComicsBackdrop() {
  return (
    <group>
      <mesh position={[0, -2, -7]}>
        <planeGeometry args={[35, 18]} />
        <meshBasicMaterial color={'#0d0416'} />
      </mesh>
      <pointLight position={[0, 2, 2]} intensity={1} color={'#ef4444'} />
      <pointLight position={[-3, 1, 1]} intensity={0.7} color={'#f97316'} />
      <pointLight position={[3, 1, 1]} intensity={0.7} color={'#fbbf24'} />
      <ComicEffects />
      <EnhancedSakuraPetals count={60} /> {/* Меньше лепестков для комиксов */}
    </group>
  );
}

/** ======= КНИЖНЫЙ ФОН ======= */
function FloatingBooks({ count = 20 }) {
  const meshes = useRef<THREE.Group>(null);
  const books = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 25,
        y: Math.random() * 10 + 2,
        z: (Math.random() - 0.5) * 15 - 3,
        rotX: Math.random() * Math.PI * 2,
        rotY: Math.random() * Math.PI * 2,
        rotZ: Math.random() * Math.PI * 2,
        speed: 0.05 + Math.random() * 0.1,
        phase: Math.random() * Math.PI * 2,
        scale: 0.3 + Math.random() * 0.4,
      })),
    [count]
  );

  useFrame((state) => {
    if (!meshes.current) return;
    const time = state.clock.elapsedTime;

    meshes.current.children.forEach((book, i) => {
      const b = books[i];
      book.position.y = b.y + Math.sin(time * b.speed + b.phase) * 1.5;
      book.position.x = b.x + Math.cos(time * b.speed * 0.7 + b.phase) * 0.8;
      book.rotation.x = b.rotX + time * b.speed * 0.3;
      book.rotation.y = b.rotY + time * b.speed * 0.5;
      book.rotation.z = b.rotZ + time * b.speed * 0.2;
    });
  });

  return (
    <group ref={meshes}>
      {books.map((book, i) => (
        <mesh
          key={i}
          position={[book.x, book.y, book.z]}
          scale={[book.scale, book.scale, book.scale]}
        >
          <boxGeometry args={[0.8, 1.2, 0.15]} />
          <meshStandardMaterial
            color={i % 3 === 0 ? '#f59e0b' : i % 3 === 1 ? '#fcd34d' : '#92400e'}
            emissive={i % 3 === 0 ? '#f59e0b' : i % 3 === 1 ? '#fcd34d' : '#92400e'}
            emissiveIntensity={0.2}
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
      ))}
    </group>
  );
}

function AncientRunes({ count = 15 }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const radius = 12;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * radius, Math.sin(i * 0.5) * 3, Math.sin(angle) * radius]}
          >
            <planeGeometry args={[0.5, 0.8]} />
            <meshStandardMaterial
              color="#fcd34d"
              emissive="#f59e0b"
              emissiveIntensity={0.3}
              transparent
              opacity={0.6}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function BooksBackdrop() {
  return (
    <group>
      <mesh position={[0, -1, -8]}>
        <planeGeometry args={[40, 20]} />
        <meshBasicMaterial color="#1a0f0a" />
      </mesh>

      <ambientLight intensity={0.5} />
      <pointLight position={[0, 3, 3]} intensity={1} color={'#f59e0b'} decay={2} />
      <pointLight position={[-4, 2, 2]} intensity={0.7} color={'#fcd34d'} decay={2} />
      <pointLight position={[4, 1, 2]} intensity={0.6} color={'#92400e'} decay={2} />

      <FloatingBooks count={25} />
      <AncientRunes count={18} />
    </group>
  );
}

/** ======= ФИЛЬМОВЫЙ ФОН ======= */
function FilmStrips({ count = 8 }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.z = state.clock.elapsedTime * 0.02;
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const radius = 18;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            rotation={[0, -angle, 0]}
          >
            <planeGeometry args={[1, 8]} />
            <meshStandardMaterial
              color="#10b981"
              emissive="#064e3b"
              emissiveIntensity={0.2}
              transparent
              opacity={0.4}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function CinemaSpotlights() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      child.position.y = 5 + Math.sin(time * 0.5 + i) * 0.5;
      child.rotation.x = Math.sin(time * 0.3 + i) * 0.2;
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[(Math.random() - 0.5) * 20, 5, (Math.random() - 0.5) * 10 - 2]}>
          <cylinderGeometry args={[0.1, 2, 8, 8]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={0.4}
            transparent
            opacity={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

function MoviesBackdrop() {
  return (
    <group>
      <mesh position={[0, -1, -8]}>
        <planeGeometry args={[40, 20]} />
        <meshBasicMaterial color="#0a1512" />
      </mesh>

      <ambientLight intensity={0.4} />
      <pointLight position={[0, 4, 3]} intensity={1.2} color={'#10b981'} decay={2} />
      <pointLight position={[-5, 2, 2]} intensity={0.8} color={'#86efac'} decay={2} />
      <pointLight position={[5, 1, 2]} intensity={0.6} color={'#065f46'} decay={2} />

      <FilmStrips count={12} />
      <CinemaSpotlights />
    </group>
  );
}

/** ======= ЗВЕЗДНОЕ ПОЛЕ (улучшенное) ======= */
function EnhancedStarsLayer({
  count = 1200,
  size = 0.025,
  depth = 28,
  color = '#9bb1ff',
  speed = 0.015,
}) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 0] = (Math.random() - 0.5) * depth;
      arr[i * 3 + 1] = (Math.random() - 0.5) * (depth * 0.7);
      arr[i * 3 + 2] = (Math.random() - 0.5) * (depth * 0.5);
    }
    return arr;
  }, [count, depth]);

  const sizes = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      arr[i] = Math.random() * size * 2;
    }
    return arr;
  }, [count, size]);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return g;
  }, [positions, sizes]);

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color,
        size,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.8,
        vertexColors: false,
      }),
    [color, size]
  );

  const pointsRef = useRef<THREE.Points>(null);
  useFrame((state, dt) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += speed * dt;
      pointsRef.current.rotation.x += speed * 0.3 * dt;
    }
  });

  return <points ref={pointsRef} geometry={geo} material={mat} />;
}

export default function GlobalBackground() {
  const theme = useCurrentTheme();
  const isAnimeLike = theme === 'anime';
  const isComicsLike = theme === 'comics';
  const isBooksLike = theme === 'books';
  const isMoviesLike = theme === 'movies';

  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return (
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(80%_60%_at_50%_-10%,#0d1020,transparent_70%)]" />
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <Canvas camera={{ position: [0, 0, 10], fov: 65 }} dpr={[1, 2]}>
        <color
          attach="background"
          args={[
            isAnimeLike
              ? '#070916'
              : isComicsLike
              ? '#0a0512'
              : isBooksLike
              ? '#1a0f0a'
              : isMoviesLike
              ? '#0a1512'
              : '#05060a',
          ]}
        />

        <Suspense fallback={null}>
          {isAnimeLike ? (
            <AnimeBackdrop />
          ) : isComicsLike ? (
            <ComicsBackdrop />
          ) : isBooksLike ? (
            <BooksBackdrop />
          ) : isMoviesLike ? (
            <MoviesBackdrop />
          ) : (
            <>
              <EnhancedStarsLayer
                count={1500}
                size={0.025}
                depth={30}
                color="#9bb1ff"
                speed={0.012}
              />
              <EnhancedStarsLayer
                count={800}
                size={0.035}
                depth={25}
                color="#a0e0ff"
                speed={0.025}
              />
              <EnhancedStarsLayer count={400} size={0.05} depth={20} color="#ffffff" speed={0.04} />
            </>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
