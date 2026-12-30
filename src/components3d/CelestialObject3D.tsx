'use client';

import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CelestialObjectData } from '@/types/universe';
import { CELESTIAL_OBJECTS, getCelestialObject } from '@/data/celestialObjects';
import { getTexture, mulberry32 } from '@/utils/proceduralTextures';
import { useUniverseStore } from '@/store/universeStore';

type Vec3 = [number, number, number];

function gauss(rng: () => number): number {
  return (rng() + rng() + rng() + rng() - 2) * 0.7071;
}

function mix3(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

function makeStarPoints(
  positions: Float32Array,
  colors: Float32Array,
  size: number,
  opacity: number,
): THREE.Points {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size,
    map: getTexture('star'),
    vertexColors: true,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  return new THREE.Points(geometry, material);
}

/* -------------------------------------------------------------------------- */
/*  Spiral galaxies                                                           */
/* -------------------------------------------------------------------------- */

const GALAXY_CORE: Vec3 = [1.0, 0.97, 0.9];
const GALAXY_MID: Vec3 = [0.3, 0.76, 0.98];
const GALAXY_OUTER: Vec3 = [0.5, 0.55, 0.97];

function SpiralGalaxy({ variant }: { variant: 'milky-way' | 'andromeda' }) {
  const isMilky = variant === 'milky-way';

  const points = useMemo(() => {
    const count = isMilky ? 14000 : 16000;
    const arms = isMilky ? 4 : 2;
    const maxR = isMilky ? 5.4 : 5.9;
    const rng = mulberry32(isMilky ? 2024 : 2025);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      let r: number;
      let angle: number;
      let y: number;

      if (rng() < 0.2) {
        // Bulge / core
        r = Math.pow(rng(), 2.1) * maxR * 0.24;
        angle = rng() * Math.PI * 2;
        y = gauss(rng) * (0.18 + r * 0.35);
      } else {
        const t = Math.pow(rng(), 0.62);
        r = 0.4 + t * maxR;
        const arm = Math.floor(rng() * arms);
        const spin = isMilky ? 2.5 : 3.6;
        const spread = isMilky ? 0.3 + t * 0.5 : 0.22 + t * 0.42;
        angle =
          (arm / arms) * Math.PI * 2 + t * spin * Math.PI + gauss(rng) * spread * 0.6;
        y = gauss(rng) * (0.09 + 0.22 * (1 - t * 0.8));
      }

      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * r;

      const t = Math.min(1, r / maxR);
      const base = t < 0.42 ? mix3(GALAXY_CORE, GALAXY_MID, t / 0.42) : mix3(GALAXY_MID, GALAXY_OUTER, (t - 0.42) / 0.58);
      const brightness = 0.45 + rng() * 0.55;
      colors[i * 3] = base[0] * brightness;
      colors[i * 3 + 1] = base[1] * brightness;
      colors[i * 3 + 2] = base[2] * brightness;
    }

    // Core glow cluster
    const glowCount = 800;
    const total = count + glowCount;
    const pos2 = new Float32Array(total * 3);
    const col2 = new Float32Array(total * 3);
    pos2.set(positions);
    col2.set(colors);
    for (let i = count; i < total; i += 1) {
      const r = Math.pow(rng(), 2.4) * maxR * 0.12;
      const a = rng() * Math.PI * 2;
      pos2[i * 3] = Math.cos(a) * r;
      pos2[i * 3 + 1] = gauss(rng) * 0.09;
      pos2[i * 3 + 2] = Math.sin(a) * r;
      const b = 0.7 + rng() * 0.3;
      col2[i * 3] = 1.0 * b;
      col2[i * 3 + 1] = 0.95 * b;
      col2[i * 3 + 2] = 0.86 * b;
    }

    return makeStarPoints(pos2, col2, isMilky ? 0.085 : 0.08, 0.95);
  }, [isMilky]);

  useFrame((_, delta) => {
    points.rotation.y += Math.min(delta, 0.05) * (isMilky ? 0.05 : 0.04);
  });

  return (
    <group rotation={isMilky ? [0.22, 0, 0.08] : [0.42, 0, -0.32]}>
      <primitive object={points} />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Nebula                                                                    */
/* -------------------------------------------------------------------------- */

function NebulaCloud() {
  const points = useMemo(() => {
    const rng = mulberry32(3030);
    const clusters: Array<{ center: Vec3; spread: Vec3; color: Vec3; count: number }> = [
      { center: [0, 0, 0], spread: [1.6, 1.0, 1.2], color: [0.22, 0.74, 0.97], count: 3200 },
      { center: [1.6, 0.5, -0.6], spread: [1.7, 1.3, 1.3], color: [0.51, 0.55, 0.97], count: 3400 },
      { center: [-1.8, -0.4, 0.5], spread: [1.5, 1.2, 1.2], color: [0.64, 0.55, 0.97], count: 3000 },
      { center: [0.4, -1.1, 0.8], spread: [1.9, 0.9, 1.4], color: [0.35, 0.65, 0.95], count: 2600 },
      { center: [-0.6, 1.2, -0.8], spread: [1.6, 0.9, 1.2], color: [0.62, 0.72, 0.98], count: 2000 },
      { center: [0.1, 0.1, 0.6], spread: [0.7, 0.6, 0.6], color: [0.95, 0.97, 1.0], count: 900 },
    ];
    const total = clusters.reduce((sum, c) => sum + c.count, 0);
    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    let index = 0;
    for (const cluster of clusters) {
      for (let i = 0; i < cluster.count; i += 1) {
        const gx = gauss(rng);
        const gy = gauss(rng);
        const gz = gauss(rng);
        const radius = Math.sqrt(gx * gx + gy * gy + gz * gz);
        const falloff = Math.exp(-radius * radius * 0.55);
        positions[index * 3] = cluster.center[0] + gx * cluster.spread[0];
        positions[index * 3 + 1] = cluster.center[1] + gy * cluster.spread[1];
        positions[index * 3 + 2] = cluster.center[2] + gz * cluster.spread[2];
        const b = 0.25 + falloff * 0.75;
        colors[index * 3] = cluster.color[0] * b;
        colors[index * 3 + 1] = cluster.color[1] * b;
        colors[index * 3 + 2] = cluster.color[2] * b;
        index += 1;
      }
    }
    return makeStarPoints(positions, colors, 1.55, 0.14);
  }, []);

  const dust = useMemo(() => {
    const rng = mulberry32(4040);
    const count = 2200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const along = rng();
      const a = (along - 0.5) * 4.2;
      const spread = 0.5 + along * 0.9;
      positions[i * 3] = a;
      positions[i * 3 + 1] = gauss(rng) * spread * 0.55;
      positions[i * 3 + 2] = gauss(rng) * spread * 0.65 - 0.3;
      const base = mix3([0.22, 0.74, 0.97], [0.5, 0.5, 0.95], rng());
      const b = 0.3 + rng() * 0.5;
      colors[i * 3] = base[0] * b;
      colors[i * 3 + 1] = base[1] * b;
      colors[i * 3 + 2] = base[2] * b;
    }
    return makeStarPoints(positions, colors, 0.95, 0.18);
  }, []);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    points.rotation.y += d * 0.018;
    dust.rotation.y -= d * 0.012;
    const t = state.clock.elapsedTime;
    const s = 1 + Math.sin(t * 0.22) * 0.025;
    points.scale.setScalar(s);
    dust.scale.setScalar(2 - s);
  });

  return (
    <group rotation={[0.12, 0, 0.06]}>
      <primitive object={points} />
      <primitive object={dust} />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Black hole                                                                */
/* -------------------------------------------------------------------------- */

function BlackHoleModel() {
  const disk = useMemo(() => {
    const rng = mulberry32(5050);
    const count = 5200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const inner = 1.38;
    const outer = 3.5;
    const warm: Vec3 = [1.0, 0.93, 0.8];
    for (let i = 0; i < count; i += 1) {
      const t = Math.pow(rng(), 0.7);
      const r = inner + t * (outer - inner);
      const angle = rng() * Math.PI * 2;
      const thickness = 0.015 + (1 - t) * 0.05 + r * 0.012;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = gauss(rng) * thickness;
      positions[i * 3 + 2] = Math.sin(angle) * r;
      const base =
        t < 0.35 ? mix3(warm, GALAXY_MID, t / 0.35) : mix3(GALAXY_MID, GALAXY_OUTER, (t - 0.35) / 0.65);
      // Inner edge is much brighter
      const b = (1 - t * 0.7) * (0.55 + rng() * 0.45);
      colors[i * 3] = base[0] * b;
      colors[i * 3 + 1] = base[1] * b;
      colors[i * 3 + 2] = base[2] * b;
    }
    return makeStarPoints(positions, colors, 0.075, 0.9);
  }, []);

  useFrame((_, delta) => {
    disk.rotation.y += Math.min(delta, 0.05) * 0.55;
  });

  return (
    <group>
      {/* Event horizon */}
      <mesh>
        <sphereGeometry args={[0.96, 64, 48]} />
        <meshBasicMaterial color="#000000" toneMapped={false} />
      </mesh>

      {/* Accretion disk + photon ring, tilted */}
      <group rotation={[-0.48, 0, 0.3]}>
        <primitive object={disk} />
        <mesh>
          <torusGeometry args={[1.06, 0.02, 12, 120]} />
          <meshBasicMaterial
            color="#e0f2fe"
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[1.18, 0.011, 10, 120]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.34, 3.55, 96, 1]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asteroid                                                                  */
/* -------------------------------------------------------------------------- */

function rockNoise(x: number, y: number, z: number): number {
  return (
    Math.sin(x * 2.3 + 1.1) * Math.cos(y * 2.9 + 0.4) * 0.5 +
    Math.sin(y * 4.7 + 2.0) * Math.cos(z * 4.1 + 0.9) * 0.3 +
    Math.sin(z * 7.9 + x * 3.1) * 0.15 +
    Math.sin(x * 13.0 + y * 11.0 + z * 9.0) * 0.07
  );
}

function createLumpySphere(radius: number, amplitude: number, width: number, height: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, width, height);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = rockNoise(x * 1.3 + 0.7, y * 1.3 - 0.4, z * 1.3 + 1.2);
    const factor = 1 + n * amplitude;
    pos.setXYZ(i, x * factor, y * factor, z * factor);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function AsteroidModel() {
  const geometry = useMemo(() => createLumpySphere(1.42, 0.3, 128, 96), []);
  const meshRef = useMemo(() => ({ current: null as THREE.Mesh | null }), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8e8c87',
        roughness: 1,
        metalness: 0.04,
      }),
    [],
  );
  const mesh = useMemo(() => new THREE.Mesh(geometry, material), [geometry, material]);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    mesh.rotation.y += d * 0.14;
    mesh.rotation.x += d * 0.035;
    void meshRef;
  });

  return <primitive object={mesh} rotation={[0.25, 0.4, -0.15]} />;
}

/* -------------------------------------------------------------------------- */
/*  Comet                                                                     */
/* -------------------------------------------------------------------------- */

function CometModel() {
  const groupRef = useMemo(() => ({ current: null as THREE.Group | null }), []);

  const nucleus = useMemo(() => {
    const geo = createLumpySphere(0.42, 0.24, 64, 48);
    const mat = new THREE.MeshStandardMaterial({
      color: '#cfe2ea',
      roughness: 0.85,
      metalness: 0.05,
      emissive: new THREE.Color('#38BDF8'),
      emissiveIntensity: 0.14,
    });
    return new THREE.Mesh(geo, mat);
  }, []);

  const tail = useMemo(() => {
    const rng = mulberry32(6060);
    const count = 2400;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const head: Vec3 = [0.78, 0.94, 1.0];
    const end: Vec3 = [0.3, 0.42, 0.95];
    for (let i = 0; i < count; i += 1) {
      const t = Math.pow(rng(), 1.35);
      const x = -(0.35 + t * 7.8);
      const spread = 0.06 + t * t * 1.15 + t * 0.22;
      positions[i * 3] = x;
      positions[i * 3 + 1] = gauss(rng) * spread + Math.sin(t * 3.2) * 0.16 * t;
      positions[i * 3 + 2] = gauss(rng) * spread;
      const base = mix3(head, end, t);
      const b = (1 - t * 0.72) * (0.55 + rng() * 0.45);
      colors[i * 3] = base[0] * b;
      colors[i * 3 + 1] = base[1] * b;
      colors[i * 3 + 2] = base[2] * b;
    }
    return makeStarPoints(positions, colors, 0.12, 0.8);
  }, []);

  const ionTail = useMemo(() => {
    const rng = mulberry32(6161);
    const count = 900;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const t = Math.pow(rng(), 1.1);
      positions[i * 3] = -(0.4 + t * 8.6);
      positions[i * 3 + 1] = gauss(rng) * (0.03 + t * 0.24) + Math.sin(t * 2.4) * 0.3 * t;
      positions[i * 3 + 2] = gauss(rng) * (0.03 + t * 0.2);
      const base = mix3([0.6, 0.86, 1.0], [0.3, 0.42, 0.95], t);
      const b = (1 - t * 0.8) * (0.5 + rng() * 0.5);
      colors[i * 3] = base[0] * b;
      colors[i * 3 + 1] = base[1] * b;
      colors[i * 3 + 2] = base[2] * b;
    }
    return makeStarPoints(positions, colors, 0.085, 0.75);
  }, []);

  const starTexture = useMemo(() => getTexture('star'), []);

  useFrame((state, delta) => {
    const g = groupRef.current;
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    nucleus.rotation.y += d * 0.22;
    tail.rotation.x += d * 0.03;
    if (g) {
      g.position.y = Math.sin(t * 0.35) * 0.12;
      g.rotation.z = Math.sin(t * 0.22) * 0.025;
    }
  });

  return (
    <group ref={(node) => { groupRef.current = node; }}>
      <primitive object={nucleus} />
      <primitive object={tail} />
      <primitive object={ionTail} />
      <sprite scale={[3.0, 3.0, 1]} position={[0.05, 0, 0]}>
        <spriteMaterial
          map={starTexture}
          color="#7dd3fc"
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <sprite scale={[1.25, 1.25, 1]}>
        <spriteMaterial
          map={starTexture}
          color="#f0f9ff"
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Moon                                                                      */
/* -------------------------------------------------------------------------- */

function LunarSphere() {
  const texture = useMemo(() => getTexture('moon'), []);
  const mesh = useMemo(() => {
    const geo = new THREE.SphereGeometry(1.3, 96, 64);
    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 1,
      metalness: 0,
    });
    return new THREE.Mesh(geo, mat);
  }, [texture]);

  useFrame((_, delta) => {
    mesh.rotation.y += Math.min(delta, 0.05) * 0.09;
  });

  return <primitive object={mesh} rotation={[0.2, 0, 0.1]} />;
}

/* -------------------------------------------------------------------------- */
/*  Public components                                                         */
/* -------------------------------------------------------------------------- */

export default function CelestialObject3D({ object }: { object: CelestialObjectData }) {
  switch (object.id) {
    case 'milky-way':
      return <SpiralGalaxy variant="milky-way" />;
    case 'andromeda':
      return <SpiralGalaxy variant="andromeda" />;
    case 'nebula':
      return <NebulaCloud />;
    case 'black-hole':
      return <BlackHoleModel />;
    case 'asteroid':
      return <AsteroidModel />;
    case 'comet':
      return <CometModel />;
    case 'luna':
      return <LunarSphere />;
    default:
      return <SpiralGalaxy variant="milky-way" />;
  }
}

/** Scene wrapper for the Galaxy Explorer section. */
export function GalaxyStage() {
  const selectedCelestialId = useUniverseStore((s) => s.selectedCelestialId);
  const object = getCelestialObject(selectedCelestialId) ?? CELESTIAL_OBJECTS[0];
  return (
    <group>
      <ambientLight intensity={0.35} />
      <pointLight position={[8, 6, 9]} intensity={2.6} distance={0} decay={0} color="#e0f2fe" />
      <CelestialObject3D key={object.id} object={object} />
    </group>
  );
}
