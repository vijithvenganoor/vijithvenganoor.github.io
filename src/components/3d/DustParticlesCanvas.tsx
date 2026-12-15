'use client';

import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useArcade } from '@/context/ArcadeContext';
import { useTheme } from '@/components/ThemeProvider';

function FloatingDust({ count = 80, isDark }: { count?: number; isDark: boolean }) {
  const meshRef = useRef<THREE.Points | null>(null);

  const [positions, scales] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      sc[i] = Math.random() * 0.8 + 0.2;
    }
    return [pos, sc];
  }, [count]);

  const { activeGame } = useArcade();

  useFrame((state, delta) => {
    if (!meshRef.current || activeGame) return;
    meshRef.current.rotation.y += delta * 0.03;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.05;

    // Gentle floating
    const posArray = meshRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      posArray[i * 3 + 1] += Math.sin(state.clock.elapsedTime + i) * 0.003;
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-scale"
          count={scales.length}
          array={scales}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        color={isDark ? '#E07A52' : '#C85A32'}
        transparent
        opacity={isDark ? 0.28 : 0.35}
        blending={THREE.NormalBlending}
        depthWrite={false}
      />
    </points>
  );
}

function SageParticles({ count = 40, isDark }: { count?: number; isDark: boolean }) {
  const meshRef = useRef<THREE.Points | null>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return pos;
  }, [count]);

  const { activeGame } = useArcade();

  useFrame((_, delta) => {
    if (!meshRef.current || activeGame) return;
    meshRef.current.rotation.y -= delta * 0.02;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.18}
        color={isDark ? '#6B9B76' : '#3A5A40'}
        transparent
        opacity={isDark ? 0.2 : 0.25}
        blending={THREE.NormalBlending}
        depthWrite={false}
      />
    </points>
  );
}

export default function DustParticlesCanvas() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <div
      className="hidden md:block absolute inset-0 pointer-events-none z-10 overflow-hidden"
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
        fallback={<div className="hidden" />}
      >
        <ambientLight intensity={0.6} />
        <Suspense fallback={null}>
          <FloatingDust count={70} isDark={isDark} />
          <SageParticles count={35} isDark={isDark} />
        </Suspense>
      </Canvas>
    </div>
  );
}
