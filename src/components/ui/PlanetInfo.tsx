'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Orbit, Scan, X } from 'lucide-react';
import { usePlanetSelection } from '@/hooks/usePlanetSelection';
import { useUniverseStore } from '@/store/universeStore';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function PlanetInfo() {
  const { body, isMoonSelected, isCloseUp, enterExplore, exitExplore } = usePlanetSelection();
  const activeSection = useUniverseStore((s) => s.activeSection);
  const selectedPlanetId = useUniverseStore((s) => s.selectedPlanetId);
  const selectPlanet = useUniverseStore((s) => s.selectPlanet);
  const navigate = useUniverseStore((s) => s.navigate);
  const isMissionsOpen = useUniverseStore((s) => s.isMissionsOpen);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    setExpanded(true);
  }, [selectedPlanetId]);

  const inSolarView =
    Boolean(body) &&
    !isMissionsOpen &&
    (activeSection === 'solar-system' || activeSection === 'explore-planet');

  const stats: Array<{ label: string; value: string }> = body
    ? [
        {
          label: isMoonSelected ? 'Distance from Earth' : 'Distance from Sun',
          value: body.distanceFromSun,
        },
        { label: 'Diameter', value: body.diameter },
        { label: 'Day Length', value: body.dayLength },
        { label: 'Orbital Period', value: body.yearLength },
        { label: 'Moons', value: body.moons },
        { label: 'Mean Temperature', value: body.temperature },
        { label: 'Surface Gravity', value: body.gravity },
      ]
    : [];

  return (
    <AnimatePresence>
      {inSolarView && body && (
        <motion.aside
          key={`planet-info-${body.id}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="glass-panel fixed inset-x-3 bottom-[4.75rem] z-30 flex max-h-[60vh] flex-col overflow-hidden rounded-xl md:inset-x-auto md:bottom-auto md:right-6 md:top-24 md:max-h-[calc(100dvh-7.5rem)] md:w-[360px] lg:w-[380px]"
          aria-label={`${body.name} information`}
        >
          {/* Header */}
          <div className="border-b border-white/10 px-5 pb-4 pt-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#38BDF8]">
                    {isCloseUp ? 'CLOSE-UP VIEW' : 'TELEMETRY'}
                  </span>
                  <span className="text-[#475569]">/</span>
                  <span className="truncate font-mono text-[9px] uppercase tracking-[0.2em] text-[#94A3B8]">
                    {body.type}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-medium uppercase tracking-[0.12em] text-[#F8FAFC]">
                  {body.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{body.tagline}</p>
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
                  onClick={() => selectPlanet(null)}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/15 hover:text-[#F8FAFC]"
                  aria-label="Close planet panel"
                >
                  <X size={16} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          {/* Body */}
          {expanded && (
            <>
              <div className="scroll-thin flex-1 overflow-y-auto px-5 py-4">
                <p className="text-[13px] leading-relaxed text-[#94A3B8]">{body.description}</p>

                <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
                  {stats.map((stat) => (
                    <div key={stat.label} className="flex items-center justify-between gap-4 py-2.5">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">
                        {stat.label}
                      </span>
                      <span className="text-right font-mono text-[11px] text-[#F8FAFC]">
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
                    {body.facts.map((fact) => (
                      <li key={fact} className="flex gap-2.5 text-xs leading-relaxed text-[#94A3B8]">
                        <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[#38BDF8]" />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Footer actions */}
              <div className="flex gap-2 border-t border-white/10 p-4">
                {isCloseUp ? (
                  <button
                    type="button"
                    onClick={exitExplore}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-[#38BDF8] bg-white/[0.02] px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F8FAFC] transition-colors hover:bg-[#38BDF8]/[0.14]"
                  >
                    <Orbit size={13} strokeWidth={1.75} />
                    Exit Close-Up
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={enterExplore}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-[#38BDF8] bg-white/[0.02] px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F8FAFC] transition-colors hover:bg-[#38BDF8]/[0.14]"
                  >
                    <Scan size={13} strokeWidth={1.75} />
                    Explore Close-Up
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('solar-system')}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-white/10 px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#94A3B8] transition-colors hover:border-white/30 hover:text-[#F8FAFC]"
                >
                  Overview
                </button>
              </div>
            </>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
