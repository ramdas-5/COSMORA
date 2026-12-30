'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type * as THREE from 'three';
import type { Mission, Quality, Section } from '@/types/universe';
import { CELESTIAL_OBJECTS } from '@/data/celestialObjects';
import { MISSIONS, getMissionCurrent } from '@/data/missions';
import { isMoon } from '@/data/planets';
import { spaceAudio } from '@/utils/spaceAudio';

/**
 * Mutable registry of live 3D object groups, keyed by body id.
 * CameraController reads world positions from here without React re-renders.
 */
export const planetRefs = new Map<string, THREE.Group>();

interface UniverseState {
  // Navigation
  activeSection: Section;
  selectedPlanetId: string | null;
  selectedCelestialId: string | null;
  hoveredPlanetId: string | null;

  // Simulation & settings
  isPaused: boolean;
  orbitSpeed: number;
  showOrbits: boolean;
  quality: Quality;
  soundEnabled: boolean;
  cameraResetTrigger: number;

  // Progress (persisted)
  visitedPlanets: string[];
  visitedMoons: string[];
  inspectedCelestial: string[];
  exploredCloseUp: boolean;
  completedMissions: string[];

  // UI overlays
  isSearchOpen: boolean;
  isSettingsOpen: boolean;
  isAboutOpen: boolean;
  isMissionsOpen: boolean;
  toasts: Mission[];

  // Actions
  navigate: (section: Section) => void;
  selectPlanet: (id: string | null) => void;
  setHoveredPlanet: (id: string | null) => void;
  selectCelestial: (id: string) => void;
  goToPlanet: (id: string) => void;
  goToCelestial: (id: string) => void;
  enterExploreMode: () => void;
  exitExploreMode: () => void;
  resetCamera: () => void;

  togglePause: () => void;
  setOrbitSpeed: (value: number) => void;
  setShowOrbits: (value: boolean) => void;
  setQuality: (value: Quality) => void;
  toggleSound: () => void;

  openSearch: () => void;
  closeSearch: () => void;
  toggleSettings: (open?: boolean) => void;
  toggleAbout: (open?: boolean) => void;
  toggleMissions: (open?: boolean) => void;
  dismissToast: (id: string) => void;
  resetProgress: () => void;
  evaluateMissions: () => void;
}

function clickIfSoundOn(): void {
  if (useUniverseStore.getState().soundEnabled) {
    spaceAudio.click();
  }
}

export const useUniverseStore = create<UniverseState>()(
  persist(
    (set, get) => ({
      activeSection: 'landing',
      selectedPlanetId: null,
      selectedCelestialId: null,
      hoveredPlanetId: null,

      isPaused: false,
      orbitSpeed: 1,
      showOrbits: true,
      quality: 'high',
      soundEnabled: false,
      cameraResetTrigger: 0,

      visitedPlanets: [],
      visitedMoons: [],
      inspectedCelestial: [],
      exploredCloseUp: false,
      completedMissions: [],

      isSearchOpen: false,
      isSettingsOpen: false,
      isAboutOpen: false,
      isMissionsOpen: false,
      toasts: [],

      navigate: (section) => {
        clickIfSoundOn();
        const state = get();
        if (section === 'landing') {
          set({
            activeSection: 'landing',
            selectedPlanetId: null,
            selectedCelestialId: null,
            isMissionsOpen: false,
            isAboutOpen: false,
          });
          return;
        }
        if (section === 'solar-system') {
          set({
            activeSection: 'solar-system',
            selectedPlanetId: null,
            selectedCelestialId: null,
            isMissionsOpen: false,
            isAboutOpen: false,
          });
          return;
        }
        if (section === 'galaxy-explorer') {
          const id = state.selectedCelestialId ?? CELESTIAL_OBJECTS[0].id;
          set({
            activeSection: 'galaxy-explorer',
            selectedPlanetId: null,
            selectedCelestialId: id,
            isMissionsOpen: false,
            isAboutOpen: false,
            inspectedCelestial: state.inspectedCelestial.includes(id)
              ? state.inspectedCelestial
              : [...state.inspectedCelestial, id],
          });
          get().evaluateMissions();
          return;
        }
        set({ activeSection: section, isMissionsOpen: false, isAboutOpen: false });
      },

      selectPlanet: (id) => {
        clickIfSoundOn();
        const state = get();
        if (!id) {
          set({
            selectedPlanetId: null,
            hoveredPlanetId: null,
            activeSection: state.activeSection === 'explore-planet' ? 'solar-system' : state.activeSection,
          });
          return;
        }
        if (isMoon(id)) {
          set({
            selectedPlanetId: id,
            visitedMoons: state.visitedMoons.includes(id) ? state.visitedMoons : [...state.visitedMoons, id],
            hoveredPlanetId: null,
          });
        } else {
          set({
            selectedPlanetId: id,
            visitedPlanets: state.visitedPlanets.includes(id)
              ? state.visitedPlanets
              : [...state.visitedPlanets, id],
            hoveredPlanetId: null,
          });
        }
        get().evaluateMissions();
      },

      setHoveredPlanet: (id) => {
        if (get().hoveredPlanetId !== id) set({ hoveredPlanetId: id });
      },

      selectCelestial: (id) => {
        clickIfSoundOn();
        const state = get();
        set({
          selectedCelestialId: id,
          inspectedCelestial: state.inspectedCelestial.includes(id)
            ? state.inspectedCelestial
            : [...state.inspectedCelestial, id],
        });
        get().evaluateMissions();
      },

      goToPlanet: (id) => {
        clickIfSoundOn();
        set({ activeSection: 'solar-system', selectedCelestialId: null });
        get().selectPlanet(id);
      },

      goToCelestial: (id) => {
        clickIfSoundOn();
        set({ activeSection: 'galaxy-explorer', selectedPlanetId: null });
        get().selectCelestial(id);
      },

      enterExploreMode: () => {
        clickIfSoundOn();
        if (!get().selectedPlanetId) return;
        set({ activeSection: 'explore-planet', exploredCloseUp: true });
        get().evaluateMissions();
      },

      exitExploreMode: () => {
        clickIfSoundOn();
        set({ activeSection: 'solar-system' });
      },

      resetCamera: () => {
        clickIfSoundOn();
        set((s) => ({ cameraResetTrigger: s.cameraResetTrigger + 1 }));
      },

      togglePause: () => {
        clickIfSoundOn();
        set((s) => ({ isPaused: !s.isPaused }));
      },

      setOrbitSpeed: (value) => {
        set({ orbitSpeed: Math.min(3, Math.max(0.25, value)) });
      },

      setShowOrbits: (value) => {
        set({ showOrbits: value });
      },

      setQuality: (value) => {
        set({ quality: value });
      },

      toggleSound: () => {
        const next = !get().soundEnabled;
        if (next) {
          spaceAudio.enable();
        } else {
          spaceAudio.disable();
        }
        set({ soundEnabled: next });
        if (next) spaceAudio.click();
        get().evaluateMissions();
      },

      openSearch: () => {
        set({ isSearchOpen: true, isSettingsOpen: false, isAboutOpen: false });
      },

      closeSearch: () => {
        set({ isSearchOpen: false });
      },

      toggleSettings: (open) => {
        const next = open ?? !get().isSettingsOpen;
        set({ isSettingsOpen: next, isAboutOpen: false, isSearchOpen: false });
      },

      toggleAbout: (open) => {
        const next = open ?? !get().isAboutOpen;
        set({ isAboutOpen: next, isSettingsOpen: false, isSearchOpen: false });
      },

      toggleMissions: (open) => {
        clickIfSoundOn();
        const next = open ?? !get().isMissionsOpen;
        set({ isMissionsOpen: next });
      },

      dismissToast: (id) => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      },

      resetProgress: () => {
        set({
          visitedPlanets: [],
          visitedMoons: [],
          inspectedCelestial: [],
          exploredCloseUp: false,
          completedMissions: [],
          toasts: [],
        });
      },

      evaluateMissions: () => {
        const state = get();
        const completed = new Set(state.completedMissions);
        const newly: Mission[] = [];
        const base = {
          visitedPlanets: state.visitedPlanets,
          visitedMoons: state.visitedMoons,
          inspectedCelestial: state.inspectedCelestial,
          exploredCloseUp: state.exploredCloseUp,
          soundEnabled: state.soundEnabled,
        };
        for (const mission of MISSIONS) {
          if (completed.has(mission.id)) continue;
          const current = getMissionCurrent(mission, {
            ...base,
            completedMissions: Array.from(completed),
          });
          if (current >= mission.total) {
            completed.add(mission.id);
            newly.push(mission);
          }
        }
        if (newly.length > 0) {
          set((s) => ({
            completedMissions: Array.from(completed),
            toasts: [...s.toasts, ...newly],
          }));
        } else if (completed.size !== state.completedMissions.length) {
          set({ completedMissions: Array.from(completed) });
        }
      },
    }),
    {
      name: 'cosmora-progress',
      version: 1,
      skipHydration: true,
      partialize: (state) => ({
        visitedPlanets: state.visitedPlanets,
        visitedMoons: state.visitedMoons,
        inspectedCelestial: state.inspectedCelestial,
        exploredCloseUp: state.exploredCloseUp,
        completedMissions: state.completedMissions,
        orbitSpeed: state.orbitSpeed,
        showOrbits: state.showOrbits,
        quality: state.quality,
      }),
    },
  ),
);
