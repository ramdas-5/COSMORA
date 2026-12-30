export type Section = 'landing' | 'solar-system' | 'explore-planet' | 'galaxy-explorer';

export type Quality = 'low' | 'medium' | 'high';

export type PlanetId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

export type BodyId = PlanetId | 'moon';

export interface PlanetData {
  id: PlanetId;
  name: string;
  type: string;
  tagline: string;
  description: string;
  color: string;
  radius: number;
  orbitRadius: number;
  orbitRate: number;
  rotationRate: number;
  axialTilt: number;
  initialAngle: number;
  diameter: string;
  distanceFromSun: string;
  dayLength: string;
  yearLength: string;
  moons: string;
  temperature: string;
  gravity: string;
  facts: string[];
}

export interface MoonData extends Omit<PlanetData, 'id' | 'moons'> {
  id: 'moon';
  parentId: PlanetId;
  moons: string;
}

export type BodyData = PlanetData | MoonData;

export type CelestialCategory =
  | 'Galaxy'
  | 'Nebula'
  | 'Black Hole'
  | 'Asteroid'
  | 'Comet'
  | 'Moon';

export interface CelestialObjectData {
  id: string;
  name: string;
  shortName: string;
  category: CelestialCategory;
  tagline: string;
  description: string;
  distance: string;
  diameter: string;
  composition: string;
  discovered: string;
  temperature: string;
  facts: string[];
  cameraPosition: [number, number, number];
  accent: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  icon: string;
  total: number;
}

export interface MissionProgressState {
  visitedPlanets: string[];
  visitedMoons: string[];
  inspectedCelestial: string[];
  exploredCloseUp: boolean;
  soundEnabled: boolean;
  completedMissions: string[];
}

export type SearchKind = 'section' | 'planet' | 'moon' | 'celestial' | 'mission';
