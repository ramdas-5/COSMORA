'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import StarField from '@/components3d/StarField';
import SolarSystem from '@/components3d/SolarSystem';
import { GalaxyStage } from '@/components3d/CelestialObject3D';
import CameraController from '@/components3d/CameraController';
import { useUniverseStore } from '@/store/universeStore';
import { useDevicePerformance } from '@/hooks/useDevicePerformance';

export default function UniverseCanvas() {
  const activeSection = useUniverseStore((s) => s.activeSection);
  const selectPlanet = useUniverseStore((s) => s.selectPlanet);
  const quality = useUniverseStore((s) => s.quality);
  const { dpr, starCount } = useDevicePerformance();

  const isGalaxy = activeSection === 'galaxy-explorer';

  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 50, near: 0.1, far: 2000, position: [0, 24, 50] }}
      gl={{
        antialias: quality !== 'low',
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      onPointerMissed={() => {
        const state = useUniverseStore.getState();
        if (state.activeSection === 'solar-system' && state.selectedPlanetId) {
          state.selectPlanet(null);
        }
      }}
      style={{ touchAction: 'none' }}
    >
      <color attach="background" args={['#03050A']} />
      <Suspense fallback={null}>
        <StarField key={starCount} count={starCount} />
        {isGalaxy ? <GalaxyStage /> : <SolarSystem />}
        <CameraController />
      </Suspense>
    </Canvas>
  );
}
