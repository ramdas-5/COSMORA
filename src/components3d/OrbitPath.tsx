'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useUniverseStore } from '@/store/universeStore';

interface OrbitPathProps {
  planetId: string;
  radius: number;
}

const ORBIT_COLOR = '#94A3B8';
const ACTIVE_COLOR = '#38BDF8';

export default function OrbitPath({ planetId, radius }: OrbitPathProps) {
  const showOrbits = useUniverseStore((s) => s.showOrbits);
  const selected = useUniverseStore((s) => s.selectedPlanetId === planetId);
  const hovered = useUniverseStore((s) => s.hoveredPlanetId === planetId);

  const line = useMemo(() => {
    const segments = 180;
    const points: THREE.Vector3[] = [];
    for (let i = 0; i < segments; i += 1) {
      const a = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: ORBIT_COLOR,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    });
    return new THREE.LineLoop(geometry, material);
  }, [radius]);

  useEffect(() => {
    const material = line.material as THREE.LineBasicMaterial;
    if (selected) {
      material.color.set(ACTIVE_COLOR);
      material.opacity = 0.45;
    } else if (hovered) {
      material.color.set(ACTIVE_COLOR);
      material.opacity = 0.3;
    } else {
      material.color.set(ORBIT_COLOR);
      material.opacity = 0.12;
    }
    material.needsUpdate = true;
  }, [line, selected, hovered]);

  if (!showOrbits) return null;
  return <primitive object={line} />;
}
