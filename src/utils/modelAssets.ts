import type { PlanetId } from '@/types/universe';

/** Planet models that come from GLB files in public/models. */
export type ModelPlanetId = 'mercury' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'neptune';
export type ModelKey = ModelPlanetId | 'sun';

export interface ModelConfig {
  url: string;
  /** Material name of the planet body, when the file also holds rings or moons. */
  bodyMaterial?: string;
  /** Material name of the outer shell to hide. */
  hideMaterial?: string;
  /** Materials that emit light (the Sun). */
  emissive?: boolean;
}

export const MODEL_CONFIG: Record<ModelKey, ModelConfig> = {
  mercury: { url: '/models/mercury.glb' },
  earth: { url: '/models/earth.glb' },
  mars: { url: '/models/mars.glb', bodyMaterial: 'material_0' },
  jupiter: { url: '/models/jupiter.glb' },
  saturn: { url: '/models/saturn.glb', bodyMaterial: 'saturn1_A' },
  neptune: { url: '/models/neptune.glb' },
  sun: { url: '/models/sun.glb', emissive: true },
};

export const MODEL_URLS: string[] = Object.values(MODEL_CONFIG).map((config) => config.url);

export function getPlanetModelKey(id: PlanetId): ModelPlanetId | null {
  switch (id) {
    case 'mercury':
    case 'earth':
    case 'mars':
    case 'jupiter':
    case 'saturn':
    case 'neptune':
      return id;
    default:
      // Venus and Uranus keep their procedural spheres.
      return null;
  }
}
