'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  CircleDot,
  Cloud,
  Hexagon,
  Moon,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { CELESTIAL_OBJECTS, getCelestialObject } from '@/data/celestialObjects';
import { useUniverseStore } from '@/store/universeStore';
import type { CelestialCategory } from '@/types/universe';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const CELESTIAL_ICONS: Record<CelestialCategory, LucideIcon> = {
  Galaxy: Sparkles,
  Nebula: Cloud,
  'Black Hole': CircleDot,
  Asteroid: Hexagon,
  Comet: Wind,
  Moon: Moon,
};

export default function GalaxyExplorer() {
  const activeSection = useUniverseStore((s) => s.activeSection);
  const selectedCelestialId = useUniverseStore((s) => s.selectedCelestialId);
  const selectCelestial = useUniverseStore((s) => s.selectCelestial);
  const navigate = useUniverseStore((s) => s.navigate);
  const isMissionsOpen = useUniverseStore((s) => s.isMissionsOpen);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    setExpanded(true);
  }, [selectedCelestialId]);

  const visible = activeSection === 'galaxy-explorer' && !isMissionsOpen;
  const object = getCelestialObject(selectedCelestialId) ?? CELESTIAL_OBJECTS[0];
  const HeaderIcon = CELESTIAL_ICONS[object.category];

  const stats: Array<{ label: string; value: string }> = [
    { label: 'Category', value: object.category },
    { label: 'Distance', value: object.distance },
    { label: 'Size', value: object.diameter },
    { label: 'Composition', value: object.composition },
    { label: 'Discovery', value: object.discovered },
    { label: 'Temperature', value: object.temperature },
  ];

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          key="galaxy-explorer"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="glass-panel fixed inset-x-3 bottom-[4.75rem] z-30 flex max-h-[60vh] flex-col overflow-hidden rounded-xl md:inset-x-auto md:bottom-auto md:right-6 md:top-24 md:max-h-[calc(100dvh-7.5rem)] md:w-[360px] lg:w-[380px]"
          aria-label="Galaxy explorer"
        >
          {/* Header */}
          <div className="border-b border-white/10 px-5 pb-4 pt-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <HeaderIcon size={13} strokeWidth={1.75} className="text-[#38BDF8]" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#38BDF8]">
                    GALAXY EXPLORER
                  </span>
                  <span className="text-[#475569]">/</span>
                  <span className="truncate font-mono text-[9px] uppercase tracking-[0.2em] text-[#94A3B8]">
                    {object.category}
                  </span>
                </div>
                <h2 className="mt-2 truncate text-lg font-medium uppercase tracking-[0.12em] text-[#F8FAFC]">
                  {object.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{object.tagline}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/15 hover:text-[#F8FAFC] md:hidden"
                  aria-label={expanded ? 'Collapse panel' : 'Expand panel'}
                  aria-expanded={expanded}
                >
                  {expanded ? (
                    <ChevronDown size={16} strokeWidth={1.75} />
                  ) : (
                    <ChevronUp size={16} strokeWidth={1.75} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('solar-system')}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/15 hover:text-[#F8FAFC]"
                  aria-label="Close galaxy explorer"
                >
                  <X size={16} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          {expanded && (
            <>
              <div className="scroll-thin flex-1 overflow-y-auto px-5 py-4">
                {/* Object selector */}
                <div className="grid grid-cols-2 gap-1.5">
                  {CELESTIAL_OBJECTS.map((item) => {
                    const Icon = CELESTIAL_ICONS[item.category];
                    const selected = item.id === object.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectCelestial(item.id)}
                        className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-left text-[10px] font-medium uppercase tracking-[0.1em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60 ${
                          selected
                            ? 'border-[#38BDF8]/45 bg-[#38BDF8]/10 text-[#F8FAFC]'
                            : 'border-white/10 text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]'
                        }`}
                        aria-pressed={selected}
                      >
                        <Icon
                          size={13}
                          strokeWidth={1.75}
                          className={selected ? 'shrink-0 text-[#38BDF8]' : 'shrink-0'}
                        />
                        <span className="truncate">{item.shortName}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-5 text-[13px] leading-relaxed text-[#94A3B8]">{object.description}</p>

                <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
                  {stats.map((stat) => (
                    <div key={stat.label} className="flex items-start justify-between gap-4 py-2.5">
                      <span className="shrink-0 pt-[1px] text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                        {stat.label}
                      </span>
                      <span className="text-right font-mono text-[11px] leading-relaxed text-[#F8FAFC]">
                        {stat.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  <h3 className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#475569]">
                    KEY FACTS
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {object.facts.map((fact) => (
                      <li key={fact} className="flex gap-2.5 text-xs leading-relaxed text-[#94A3B8]">
                        <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[#38BDF8]" />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex gap-2 border-t border-white/10 p-4">
                <button
                  type="button"
                  onClick={() => navigate('solar-system')}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-[#38BDF8] bg-white/[0.02] px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F8FAFC] transition-colors hover:bg-[#38BDF8]/[0.14]"
                >
                  Return to Solar System
                </button>
              </div>
            </>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
