import { PLANET_IDS } from '@/data/planets';
import { CELESTIAL_OBJECTS } from '@/data/celestialObjects';
import type { Mission, MissionProgressState } from '@/types/universe';

export const MISSIONS: Mission[] = [
  {
    id: 'first-light',
    title: 'First Light',
    description: 'Inspect any planet in the Solar System.',
    icon: 'telescope',
    total: 1,
  },
  {
    id: 'inner-orbit',
    title: 'Inner Orbit',
    description: 'Visit Mercury, Venus, Earth and Mars.',
    icon: 'orbit',
    total: 4,
  },
  {
    id: 'storm-chaser',
    title: 'Storm Chaser',
    description: 'Inspect Jupiter and its banded storms.',
    icon: 'wind',
    total: 1,
  },
  {
    id: 'ring-world',
    title: 'Ring World',
    description: 'Inspect Saturn and its ring system.',
    icon: 'circle-dot',
    total: 1,
  },
  {
    id: 'lunar-orbit',
    title: 'Lunar Orbit',
    description: 'Visit Earth\u2019s Moon.',
    icon: 'moon',
    total: 1,
  },
  {
    id: 'close-encounter',
    title: 'Close Encounter',
    description: 'Enter close-up planet exploration mode.',
    icon: 'scan',
    total: 1,
  },
  {
    id: 'grand-tour',
    title: 'Grand Tour',
    description: 'Visit all eight planets.',
    icon: 'globe',
    total: PLANET_IDS.length,
  },
  {
    id: 'deep-sky',
    title: 'Deep Sky Survey',
    description: 'Inspect every object in Galaxy Explorer.',
    icon: 'sparkles',
    total: CELESTIAL_OBJECTS.length,
  },
  {
    id: 'event-horizon',
    title: 'Event Horizon',
    description: 'Inspect the supermassive black hole.',
    icon: 'aperture',
    total: 1,
  },
  {
    id: 'signal',
    title: 'Signal Acquired',
    description: 'Enable the ambient space audio.',
    icon: 'volume-2',
    total: 1,
  },
  {
    id: 'cosmic-fellow',
    title: 'Cosmora Fellow',
    description: 'Complete every other mission.',
    icon: 'award',
    total: 10,
  },
];

export function getMissionCurrent(mission: Mission, state: MissionProgressState): number {
  switch (mission.id) {
    case 'first-light':
      return Math.min(1, state.visitedPlanets.length);
    case 'inner-orbit':
      return ['mercury', 'venus', 'earth', 'mars'].filter((id) => state.visitedPlanets.includes(id))
        .length;
    case 'storm-chaser':
      return state.visitedPlanets.includes('jupiter') ? 1 : 0;
    case 'ring-world':
      return state.visitedPlanets.includes('saturn') ? 1 : 0;
    case 'lunar-orbit':
      return state.visitedMoons.includes('moon') ? 1 : 0;
    case 'close-encounter':
      return state.exploredCloseUp ? 1 : 0;
    case 'grand-tour':
      return PLANET_IDS.filter((id) => state.visitedPlanets.includes(id)).length;
    case 'deep-sky':
      return CELESTIAL_OBJECTS.filter((o) => state.inspectedCelestial.includes(o.id)).length;
    case 'event-horizon':
      return state.inspectedCelestial.includes('black-hole') ? 1 : 0;
    case 'signal':
      return state.soundEnabled ? 1 : 0;
    case 'cosmic-fellow':
      return MISSIONS.filter(
        (m) => m.id !== 'cosmic-fellow' && state.completedMissions.includes(m.id),
      ).length;
    default:
      return 0;
  }
}

export function getMissionById(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id);
}
