'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import type { PlanetData } from '@/types/universe';
import { MOON, ORBIT_SPEED_SCALE } from '@/data/planets';
import { planetRefs, useUniverseStore } from '@/store/universeStore';
import { getTexture } from '@/utils/proceduralTextures';
import { getPlanetModelKey } from '@/utils/modelAssets';
import { prepareModel, useGltfModel } from '@/components3d/PlanetModel';
import SaturnRings from '@/components3d/SaturnRings';

const SELECT_COLOR = '#38BDF8';

function Moon() {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(MOON.initialAngle);
  const selected = useUniverseStore((s) => s.selectedPlanetId === 'moon');
  const hovered = useUniverseStore((s) => s.hoveredPlanetId === 'moon');
  const selectPlanet = useUniverseStore((s) => s.selectPlanet);
  const setHovered = useUniverseStore((s) => s.setHoveredPlanet);
  const texture = useMemo(() => getTexture('moon'), []);

  useEffect(() => {
    const g = groupRef.current;
    if (!g) return;
    planetRefs.set('moon', g);
    return () => {
      planetRefs.delete('moon');
    };
  }, []);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const d = Math.min(delta, 0.05);
    const { isPaused, orbitSpeed } = useUniverseStore.getState();
    if (!isPaused) {
      angleRef.current += d * MOON.orbitRate * ORBIT_SPEED_SCALE * orbitSpeed;
    }
    g.position.set(
      Math.cos(angleRef.current) * MOON.orbitRadius,
      0,
      Math.sin(angleRef.current) * MOON.orbitRadius,
    );
    if (meshRef.current && !isPaused) {
      meshRef.current.rotation.y += d * MOON.rotationRate * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          selectPlanet('moon');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered('moon');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[MOON.radius, 32, 24]} />
        <meshStandardMaterial map={texture} roughness={1} metalness={0} />
      </mesh>
      {(selected || hovered) && (
        <Billboard>
          <mesh>
            <ringGeometry args={[MOON.radius * 1.75, MOON.radius * 1.95, 48]} />
            <meshBasicMaterial
              color={SELECT_COLOR}
              transparent
              opacity={selected ? 0.8 : 0.35}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </Billboard>
      )}
    </group>
  );
}

export default function Planet({ data }: { data: PlanetData }) {
  const groupRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(data.initialAngle);

  const selected = useUniverseStore((s) => s.selectedPlanetId === data.id);
  const hovered = useUniverseStore((s) => s.hoveredPlanetId === data.id);
  const selectPlanet = useUniverseStore((s) => s.selectPlanet);
  const setHovered = useUniverseStore((s) => s.setHoveredPlanet);

  const texture = useMemo(() => getTexture(data.id), [data.id]);
  const cloudTexture = useMemo(() => (data.id === 'earth' ? getTexture('clouds') : null), [data.id]);

  // Planets with a GLB model use it; Venus and Uranus keep the procedural sphere.
  const modelKey = getPlanetModelKey(data.id);
  const gltf = useGltfModel(modelKey);
  const preparedModel = useMemo(
    () => (gltf && modelKey ? prepareModel(gltf, modelKey, data.radius) : null),
    [gltf, modelKey, data.radius],
  );

  const atmosphereMaterial = useMemo(() => {
    if (data.id !== 'earth') return null;
    return new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.8);
          gl_FragColor = vec4(vec3(0.28, 0.66, 0.98), rim * 0.9);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
  }, [data.id]);

  useEffect(() => {
    const g = groupRef.current;
    if (!g) return;
    planetRefs.set(data.id, g);
    return () => {
      planetRefs.delete(data.id);
    };
  }, [data.id]);

  useEffect(() => {
    return () => {
      atmosphereMaterial?.dispose();
    };
  }, [atmosphereMaterial]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const d = Math.min(delta, 0.05);
    const { isPaused, orbitSpeed } = useUniverseStore.getState();
    if (!isPaused) {
      angleRef.current += d * data.orbitRate * ORBIT_SPEED_SCALE * orbitSpeed;
    }
    g.position.set(
      Math.cos(angleRef.current) * data.orbitRadius,
      0,
      Math.sin(angleRef.current) * data.orbitRadius,
    );
    if (!isPaused) {
      if (spinRef.current) {
        spinRef.current.rotation.y += d * data.rotationRate * (0.4 + orbitSpeed * 0.25);
      }
      if (cloudRef.current) {
        cloudRef.current.rotation.y += d * (data.rotationRate * 0.55 + 0.06);
      }
    }
  });

  const tilt = THREE.MathUtils.degToRad(data.axialTilt);
  const r = data.radius;
  const hasRings =
    preparedModel !== null && (data.id === 'mars' || data.id === 'saturn');
  const selectInner = hasRings ? r * 2.1 : r * 1.52;
  const selectOuter = hasRings ? r * 2.16 : r * 1.58;

  const handleSelect = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    selectPlanet(data.id);
  };

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(data.id);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    setHovered(null);
    document.body.style.cursor = 'auto';
  };

  return (
    <group ref={groupRef} position={[Math.cos(data.initialAngle) * data.orbitRadius, 0, Math.sin(data.initialAngle) * data.orbitRadius]}>
      <group rotation={[0, 0, tilt]}>
        <group ref={spinRef} onClick={handleSelect} onPointerOver={handleOver} onPointerOut={handleOut}>
          {preparedModel ? (
            <primitive object={preparedModel} />
          ) : (
            <mesh>
              <sphereGeometry args={[r, 64, 48]} />
              <meshStandardMaterial map={texture} roughness={0.94} metalness={0} />
            </mesh>
          )}
        </group>

        {data.id === 'earth' && cloudTexture && (
          <>
            <mesh ref={cloudRef} renderOrder={1}>
              <sphereGeometry args={[r * 1.015, 64, 48]} />
              <meshStandardMaterial
                map={cloudTexture}
                transparent
                opacity={0.85}
                depthWrite={false}
                roughness={1}
                metalness={0}
              />
            </mesh>
            {atmosphereMaterial && (
              <mesh material={atmosphereMaterial} scale={1.09} renderOrder={3}>
                <sphereGeometry args={[r, 64, 48]} />
              </mesh>
            )}
          </>
        )}

        {data.id === 'saturn' && !preparedModel && <SaturnRings radius={r} />}
      </group>

      {(selected || hovered) && (
        <Billboard>
          <mesh>
            <ringGeometry args={[selectInner, selectOuter, 72]} />
            <meshBasicMaterial
              color={SELECT_COLOR}
              transparent
              opacity={selected ? 0.8 : 0.35}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </Billboard>
      )}

      {data.id === 'earth' && <Moon />}
    </group>
  );
}
