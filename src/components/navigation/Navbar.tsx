'use client';

import { useEffect, useState } from 'react';
import {
  Award,
  Fullscreen,
  Home,
  Info,
  Minimize2,
  Orbit,
  Search,
  Settings,
  Telescope,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useUniverseStore } from '@/store/universeStore';
import type { Section } from '@/types/universe';

interface NavLink {
  id: Section;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

const NAV_LINKS: NavLink[] = [
  { id: 'landing', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'solar-system', label: 'Solar System', shortLabel: 'System', icon: Orbit },
  { id: 'galaxy-explorer', label: 'Explore', shortLabel: 'Explore', icon: Telescope },
];

const iconButtonClass =
  'relative flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/15 hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60';

export default function Navbar() {
  const activeSection = useUniverseStore((s) => s.activeSection);
  const isMissionsOpen = useUniverseStore((s) => s.isMissionsOpen);
  const isAboutOpen = useUniverseStore((s) => s.isAboutOpen);
  const isSettingsOpen = useUniverseStore((s) => s.isSettingsOpen);
  const isSearchOpen = useUniverseStore((s) => s.isSearchOpen);
  const soundEnabled = useUniverseStore((s) => s.soundEnabled);

  const navigate = useUniverseStore((s) => s.navigate);
  const openSearch = useUniverseStore((s) => s.openSearch);
  const toggleSound = useUniverseStore((s) => s.toggleSound);
  const toggleSettings = useUniverseStore((s) => s.toggleSettings);
  const toggleAbout = useUniverseStore((s) => s.toggleAbout);
  const toggleMissions = useUniverseStore((s) => s.toggleMissions);

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement.requestFullscreen().catch(() => undefined);
    }
  };

  const isLinkActive = (id: Section): boolean => {
    if (id === 'landing') return activeSection === 'landing' && !isMissionsOpen && !isAboutOpen;
    if (id === 'solar-system') {
      return (activeSection === 'solar-system' || activeSection === 'explore-planet') && !isMissionsOpen;
    }
    return activeSection === 'galaxy-explorer' && !isMissionsOpen;
  };

  return (
    <>
      {/* Top floating bar */}
      <header className="fixed left-1/2 top-3 z-40 w-[calc(100%-1.5rem)] max-w-5xl -translate-x-1/2 sm:top-4">
        <nav className="glass-panel flex h-14 items-center justify-between rounded-xl px-3 sm:px-4">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2 pl-1 text-sm font-medium uppercase tracking-[0.28em] text-[#F8FAFC] transition-colors hover:text-[#38BDF8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60"
            aria-label="COSMORA home"
          >
            COSMORA
          </button>

          <div className="hidden items-center gap-0.5 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.id);
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.id)}
                  className={`relative rounded-md px-3 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60 ${
                    active ? 'text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0.5 left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-[#38BDF8]" />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => toggleMissions()}
              className={`relative rounded-md px-3 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60 ${
                isMissionsOpen ? 'text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              Missions
              {isMissionsOpen && (
                <span className="absolute bottom-0.5 left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-[#38BDF8]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleAbout()}
              className={`relative rounded-md px-3 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60 ${
                isAboutOpen ? 'text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              About
              {isAboutOpen && (
                <span className="absolute bottom-0.5 left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-[#38BDF8]" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={openSearch}
              className={`${iconButtonClass} ${isSearchOpen ? 'border-white/15 text-[#F8FAFC]' : ''}`}
              aria-label="Search"
              title="Search (Ctrl+K)"
            >
              <Search size={16} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className={`${iconButtonClass} ${soundEnabled ? 'text-[#38BDF8]' : ''}`}
              aria-label={soundEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
              title={soundEnabled ? 'Sound on' : 'Sound off'}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? (
                <Volume2 size={16} strokeWidth={1.75} />
              ) : (
                <VolumeX size={16} strokeWidth={1.75} />
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleSettings()}
              className={`${iconButtonClass} ${isSettingsOpen ? 'border-white/15 text-[#F8FAFC]' : ''}`}
              aria-label="Settings"
              title="Settings"
            >
              <Settings size={16} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className={iconButtonClass}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 size={16} strokeWidth={1.75} />
              ) : (
                <Fullscreen size={16} strokeWidth={1.75} />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile bottom navigation */}
      <nav className="glass-panel fixed inset-x-3 bottom-3 z-40 flex h-14 items-center justify-around rounded-xl px-1 lg:hidden">
        {NAV_LINKS.map((link) => {
          const active = isLinkActive(link.id);
          const Icon = link.icon;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => navigate(link.id)}
              className={`flex h-full flex-1 flex-col items-center justify-center gap-1 text-[9px] font-medium uppercase tracking-[0.14em] transition-colors ${
                active ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'
              }`}
              aria-label={link.label}
            >
              <Icon size={17} strokeWidth={1.75} className={active ? 'text-[#38BDF8]' : undefined} />
              {link.shortLabel}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => toggleMissions()}
          className={`flex h-full flex-1 flex-col items-center justify-center gap-1 text-[9px] font-medium uppercase tracking-[0.14em] transition-colors ${
            isMissionsOpen ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'
          }`}
          aria-label="Missions"
        >
          <Award
            size={17}
            strokeWidth={1.75}
            className={isMissionsOpen ? 'text-[#38BDF8]' : undefined}
          />
          Missions
        </button>
        <button
          type="button"
          onClick={() => toggleAbout()}
          className={`flex h-full flex-1 flex-col items-center justify-center gap-1 text-[9px] font-medium uppercase tracking-[0.14em] transition-colors ${
            isAboutOpen ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'
          }`}
          aria-label="About"
        >
          <Info size={17} strokeWidth={1.75} className={isAboutOpen ? 'text-[#38BDF8]' : undefined} />
          About
        </button>
      </nav>
    </>
  );
}
