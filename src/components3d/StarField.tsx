'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTexture, mulberry32 } from '@/utils/proceduralTextures';

export default function StarField({ count }: { count: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const points = useMemo(() => {
    const rng = mulberry32(1337);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette: Array<[number, number, number]> = [
      [0.97, 0.98, 1.0],
      [0.74, 0.86, 1.0],
      [0.6, 0.72, 1.0],
      [1.0, 0.93, 0.82],
      [0.86, 0.9, 1.0],
      [0.82, 0.94, 0.97],
    ];
    for (let i = 0; i < count; i += 1) {
      const r = 150 + Math.pow(rng(), 0.55) * 330;
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      const sinPhi = Math.sin(phi);
      positions[i * 3] = r * sinPhi * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.72;
      positions[i * 3 + 2] = r * sinPhi * Math.sin(theta);
      const c = palette[Math.floor(rng() * palette.length)];
      const b = 0.45 + rng() * 0.55;
      colors[i * 3] = c[0] * b;
      colors[i * 3 + 1] = c[1] * b;
      colors[i * 3 + 2] = c[2] * b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 2.1,
      map: getTexture('star'),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      opacity: 0.95,
    });
    return new THREE.Points(geo, mat);
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += Math.min(delta, 0.05) * 0.004;
    }
  });

  return <primitive ref={pointsRef} object={points} />;
}
