'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence } from 'framer-motion';
import LoadingScreen from '@/components/ui/LoadingScreen';
import HeroOverlay from '@/components/ui/HeroOverlay';
import PlanetInfo from '@/components/ui/PlanetInfo';
import GalaxyExplorer from '@/components/ui/GalaxyExplorer';
import MissionsPanel, { MissionToasts } from '@/components/ui/MissionsPanel';
import SearchBar from '@/components/ui/SearchBar';
import SettingsModal from '@/components/ui/SettingsModal';
import AboutModal from '@/components/ui/AboutModal';
import Controls from '@/components/ui/Controls';
import Navbar from '@/components/navigation/Navbar';
import { useUniverseStore } from '@/store/universeStore';
import { preloadTextures } from '@/utils/proceduralTextures';
import { preloadModels } from '@/utils/modelLoader';

const UniverseCanvas = dynamic(() => import('@/components3d/UniverseCanvas'), {
  ssr: false,
  loading: () => null,
});

const MIN_LOADING_MS = 1700;

export default function HomePage() {
  const activeSection = useUniverseStore((s) => s.activeSection);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);

  // Rehydrate saved progress, then preload procedural textures behind the loader.
  useEffect(() => {
    let cancelled = false;
    const startedAt = performance.now();

    void Promise.resolve(useUniverseStore.persist.rehydrate()).then(() => {
      if (cancelled) return;
      useUniverseStore.getState().evaluateMissions();
    });

    preloadTextures((value) => {
      if (!cancelled) setProgress(value * 0.25);
    })
      .then(() =>
        preloadModels((value) => {
          if (!cancelled) setProgress(0.25 + value * 0.75);
        }),
      )
      .then(() => {
        if (cancelled) return;
        const remaining = Math.max(0, MIN_LOADING_MS - (performance.now() - startedAt));
        window.setTimeout(() => {
          if (cancelled) return;
          setProgress(1);
          setReady(true);
        }, remaining);
      })
      .catch(() => {
        if (cancelled) return;
        setProgress(1);
        setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    const timer = window.setTimeout(() => setShowLoader(false), 320);
    return () => window.clearTimeout(timer);
  }, [ready]);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#03050A] text-[#F8FAFC]">
      {/* 3D universe */}
      {ready && (
        <div className="absolute inset-0 z-0">
          <UniverseCanvas />
        </div>
      )}

      {/* Landing hero */}
      <AnimatePresence>
        {ready && activeSection === 'landing' && <HeroOverlay key="hero-overlay" />}
      </AnimatePresence>

      {/* HUD layers */}
      <Navbar />
      <Controls />
      <PlanetInfo />
      <GalaxyExplorer />
      <MissionsPanel />
      <SearchBar />
      <SettingsModal />
      <AboutModal />
      <MissionToasts />

      {/* Loading screen */}
      <AnimatePresence>
        {showLoader && <LoadingScreen key="loading-screen" progress={progress} />}
      </AnimatePresence>
    </main>
  );
}
