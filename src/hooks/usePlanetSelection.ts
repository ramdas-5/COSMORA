'use client';

import { useMemo } from 'react';
import { getBody, isMoon } from '@/data/planets';
import { useUniverseStore } from '@/store/universeStore';
import type { BodyData } from '@/types/universe';

export interface PlanetSelection {
  body: BodyData | undefined;
  isSelected: boolean;
  isMoonSelected: boolean;
  isCloseUp: boolean;
  select: (id: string | null) => void;
  enterExplore: () => void;
  exitExplore: () => void;
  close: () => void;
}

/** Convenience hook for reading the selected body and its panel actions. */
export function usePlanetSelection(): PlanetSelection {
  const selectedPlanetId = useUniverseStore((s) => s.selectedPlanetId);
  const activeSection = useUniverseStore((s) => s.activeSection);
  const selectPlanet = useUniverseStore((s) => s.selectPlanet);
  const enterExploreMode = useUniverseStore((s) => s.enterExploreMode);
  const exitExploreMode = useUniverseStore((s) => s.exitExploreMode);

  return useMemo(
    () => ({
      body: getBody(selectedPlanetId),
      isSelected: selectedPlanetId !== null,
      isMoonSelected: isMoon(selectedPlanetId),
      isCloseUp: activeSection === 'explore-planet',
      select: selectPlanet,
      enterExplore: enterExploreMode,
      exitExplore: exitExploreMode,
      close: () => selectPlanet(null),
    }),
    [selectedPlanetId, activeSection, selectPlanet, enterExploreMode, exitExploreMode],
  );
}
