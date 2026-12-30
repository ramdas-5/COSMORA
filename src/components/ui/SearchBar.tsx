'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  CornerDownLeft,
  Home,
  Orbit,
  Search,
  Telescope,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PLANETS, MOON } from '@/data/planets';
import { CELESTIAL_OBJECTS } from '@/data/celestialObjects';
import { MISSIONS } from '@/data/missions';
import { useUniverseStore } from '@/store/universeStore';
import type { SearchKind } from '@/types/universe';
import { CELESTIAL_ICONS } from '@/components/ui/GalaxyExplorer';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface SearchResult {
  key: string;
  label: string;
  sub: string;
  kind: SearchKind;
  kindLabel: string;
  icon: LucideIcon;
  run: () => void;
}

export default function SearchBar() {
  const isOpen = useUniverseStore((s) => s.isSearchOpen);
  const closeSearch = useUniverseStore((s) => s.closeSearch);
  const openSearch = useUniverseStore((s) => s.openSearch);
  const navigate = useUniverseStore((s) => s.navigate);
  const goToPlanet = useUniverseStore((s) => s.goToPlanet);
  const goToCelestial = useUniverseStore((s) => s.goToCelestial);
  const toggleMissions = useUniverseStore((s) => s.toggleMissions);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcut: Ctrl/Cmd + K
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (useUniverseStore.getState().isSearchOpen) {
          useUniverseStore.getState().closeSearch();
        } else {
          useUniverseStore.getState().openSearch();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const all: SearchResult[] = [];

    all.push({
      key: 'section-landing',
      label: 'Home',
      sub: 'Landing view — overview of the universe',
      kind: 'section',
      kindLabel: 'Section',
      icon: Home,
      run: () => navigate('landing'),
    });
    all.push({
      key: 'section-solar-system',
      label: 'Solar System',
      sub: 'Explore the Sun and eight planets',
      kind: 'section',
      kindLabel: 'Section',
      icon: Orbit,
      run: () => navigate('solar-system'),
    });
    all.push({
      key: 'section-explore',
      label: 'Explore Deep Space',
      sub: 'Galaxy Explorer — galaxies, nebulae, black holes and more',
      kind: 'section',
      kindLabel: 'Section',
      icon: Telescope,
      run: () => navigate('galaxy-explorer'),
    });

    for (const planet of PLANETS) {
      all.push({
        key: `planet-${planet.id}`,
        label: planet.name,
        sub: `${planet.type} — ${planet.tagline}`,
        kind: 'planet',
        kindLabel: 'Planet',
        icon: Orbit,
        run: () => goToPlanet(planet.id),
      });
    }

    all.push({
      key: 'moon-moon',
      label: `${MOON.name} (Earth's Moon)`,
      sub: `${MOON.type} — ${MOON.tagline}`,
      kind: 'moon',
      kindLabel: 'Moon',
      icon: CELESTIAL_ICONS.Moon,
      run: () => goToPlanet('moon'),
    });

    for (const object of CELESTIAL_OBJECTS) {
      all.push({
        key: `celestial-${object.id}`,
        label: object.name,
        sub: `${object.category} — ${object.tagline}`,
        kind: 'celestial',
        kindLabel: object.category,
        icon: CELESTIAL_ICONS[object.category],
        run: () => goToCelestial(object.id),
      });
    }

    for (const mission of MISSIONS) {
      all.push({
        key: `mission-${mission.id}`,
        label: mission.title,
        sub: `Mission — ${mission.description}`,
        kind: 'mission',
        kindLabel: 'Mission',
        icon: Award,
        run: () => toggleMissions(true),
      });
    }

    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.sub.toLowerCase().includes(q) ||
        item.kindLabel.toLowerCase().includes(q),
    );
  }, [query, navigate, goToPlanet, goToCelestial, toggleMissions]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const pick = (result: SearchResult | undefined) => {
    if (!result) return;
    closeSearch();
    result.run();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="search-overlay"
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#03050A]/70 px-4 pt-20 backdrop-blur-sm sm:pt-24"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          onClick={closeSearch}
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
        >
          <motion.div
            className="glass-panel w-full max-w-xl overflow-hidden rounded-xl"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search size={16} strokeWidth={1.75} className="shrink-0 text-[#38BDF8]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(results.length - 1, i + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(0, i - 1));
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    pick(results[activeIndex]);
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    closeSearch();
                  }
                }}
                placeholder="Search planets, deep-space objects, missions..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:outline-none"
                aria-label="Search query"
                autoComplete="off"
                spellCheck={false}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-[#475569] transition-colors hover:text-[#F8FAFC]"
                  aria-label="Clear search"
                >
                  <X size={14} strokeWidth={1.75} />
                </button>
              )}
              <kbd className="hidden shrink-0 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#475569] sm:block">
                Esc
              </kbd>
            </div>

            <div className="scroll-thin max-h-[52vh] overflow-y-auto py-1.5">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#475569]">
                    NO SIGNALS FOUND
                  </p>
                  <p className="mt-2 text-xs text-[#94A3B8]">
                    Try a planet name, a deep-space object, or a section.
                  </p>
                </div>
              ) : (
                <ul>
                  {results.map((result, index) => {
                    const Icon = result.icon;
                    const active = index === activeIndex;
                    return (
                      <li key={result.key}>
                        <button
                          type="button"
                          onClick={() => pick(result)}
                          onMouseEnter={() => setActiveIndex(index)}
                          className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                            active ? 'bg-white/[0.05]' : 'bg-transparent'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                              active
                                ? 'border-[#38BDF8]/45 text-[#38BDF8]'
                                : 'border-white/10 text-[#94A3B8]'
                            }`}
                          >
                            <Icon size={14} strokeWidth={1.75} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-medium uppercase tracking-[0.1em] text-[#F8FAFC]">
                              {result.label}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-[#94A3B8]">
                              {result.sub}
                            </span>
                          </span>
                          <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] text-[#475569] sm:block">
                            {result.kindLabel}
                          </span>
                          {active && (
                            <CornerDownLeft
                              size={13}
                              strokeWidth={1.75}
                              className="hidden shrink-0 text-[#38BDF8] sm:block"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#475569]">
              <span>↑ ↓ Navigate · Enter Select</span>
              <button
                type="button"
                onClick={openSearch}
                className="hidden text-[#475569] sm:block"
                tabIndex={-1}
                aria-hidden="true"
              >
                Ctrl K
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
