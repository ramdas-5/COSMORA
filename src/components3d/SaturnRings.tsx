'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { getTexture } from '@/utils/proceduralTextures';

/**
 * Saturn's rings: a ring geometry with radially remapped UVs so the
 * concentric band texture runs from the inner edge to the outer edge.
 */
export default function SaturnRings({ radius }: { radius: number }) {
  const geometry = useMemo(() => {
    const inner = radius * 1.32;
    const outer = radius * 2.35;
    const geo = new THREE.RingGeometry(inner, outer, 180, 8);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    uv.needsUpdate = true;
    return geo;
  }, [radius]);

  const texture = useMemo(() => getTexture('ring'), []);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <meshStandardMaterial
        map={texture}
        transparent
        opacity={0.96}
        side={THREE.DoubleSide}
        depthWrite={false}
        roughness={1}
        metalness={0}
        alphaTest={0.01}
      />
    </mesh>
  );
}
