'use client';

import { PLANETS } from '@/data/planets';
import Sun from '@/components3d/Sun';
import Planet from '@/components3d/Planet';
import OrbitPath from '@/components3d/OrbitPath';

export default function SolarSystem() {
  return (
    <group>
      <ambientLight intensity={0.3} />
      <Sun />
      {PLANETS.map((planet) => (
        <Planet key={planet.id} data={planet} />
      ))}
      {PLANETS.map((planet) => (
        <OrbitPath key={`orbit-${planet.id}`} planetId={planet.id} radius={planet.orbitRadius} />
      ))}
    </group>
  );
}
