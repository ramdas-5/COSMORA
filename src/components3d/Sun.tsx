'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTexture } from '@/utils/proceduralTextures';
import { SUN_RADIUS } from '@/data/planets';
import { prepareModel, useGltfModel } from '@/components3d/PlanetModel';

export default function Sun() {
  const spinRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Sprite>(null);
  const haloRef = useRef<THREE.Sprite>(null);

  const sunTexture = useMemo(() => getTexture('sun'), []);
  const glowTexture = useMemo(() => getTexture('glow'), []);

  const gltf = useGltfModel('sun');
  const preparedModel = useMemo(
    () => (gltf ? prepareModel(gltf, 'sun', SUN_RADIUS) : null),
    [gltf],
  );

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    if (spinRef.current) {
      spinRef.current.rotation.y += d * 0.035;
    }
    sunTexture.offset.x = (sunTexture.offset.x + d * 0.0025) % 1;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 0.7) * 0.018;
    if (glowRef.current) glowRef.current.scale.setScalar(SUN_RADIUS * 4.4 * pulse);
    if (haloRef.current) haloRef.current.scale.setScalar(SUN_RADIUS * 8.5 * pulse);
  });

  return (
    <group>
      <group ref={spinRef}>
        {preparedModel ? (
          <primitive object={preparedModel} />
        ) : (
          <mesh>
            <sphereGeometry args={[SUN_RADIUS, 64, 48]} />
            <meshBasicMaterial map={sunTexture} toneMapped={false} />
          </mesh>
        )}
      </group>

      {/* Inner corona */}
      <sprite ref={glowRef} scale={[SUN_RADIUS * 4.4, SUN_RADIUS * 4.4, 1]}>
        <spriteMaterial
          map={glowTexture}
          color="#ffd9a0"
          transparent
          opacity={0.62}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>

      {/* Wide faint halo */}
      <sprite ref={haloRef} scale={[SUN_RADIUS * 8.5, SUN_RADIUS * 8.5, 1]}>
        <spriteMaterial
          map={glowTexture}
          color="#ff9a3c"
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>

      {/* Single central light, no falloff so outer planets stay visible */}
      <pointLight color="#fff4e0" intensity={3.2} distance={0} decay={0} />
    </group>
  );
}
