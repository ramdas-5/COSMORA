'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Aperture,
  Award,
  Check,
  CircleDot,
  Globe,
  Moon,
  Orbit,
  Scan,
  Sparkles,
  Telescope,
  Volume2,
  Wind,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { MISSIONS, getMissionCurrent } from '@/data/missions';
import { useUniverseStore } from '@/store/universeStore';
import type { Mission } from '@/types/universe';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const MISSION_ICONS: Record<string, LucideIcon> = {
  telescope: Telescope,
  orbit: Orbit,
  wind: Wind,
  'circle-dot': CircleDot,
  moon: Moon,
  scan: Scan,
  globe: Globe,
  sparkles: Sparkles,
  aperture: Aperture,
  'volume-2': Volume2,
  award: Award,
};

function missionIcon(name: string): LucideIcon {
  return MISSION_ICONS[name] ?? Award;
}

export default function MissionsPanel() {
  const isOpen = useUniverseStore((s) => s.isMissionsOpen);
  const toggleMissions = useUniverseStore((s) => s.toggleMissions);
  const visitedPlanets = useUniverseStore((s) => s.visitedPlanets);
  const visitedMoons = useUniverseStore((s) => s.visitedMoons);
  const inspectedCelestial = useUniverseStore((s) => s.inspectedCelestial);
  const exploredCloseUp = useUniverseStore((s) => s.exploredCloseUp);
  const soundEnabled = useUniverseStore((s) => s.soundEnabled);
  const completedMissions = useUniverseStore((s) => s.completedMissions);

  const progressState = {
    visitedPlanets,
    visitedMoons,
    inspectedCelestial,
    exploredCloseUp,
    soundEnabled,
    completedMissions,
  };

  const completedCount = completedMissions.length;
  const overallPct = Math.round((completedCount / MISSIONS.length) * 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          key="missions-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="glass-panel fixed inset-x-3 bottom-[4.75rem] z-30 flex max-h-[60vh] flex-col overflow-hidden rounded-xl md:inset-x-auto md:bottom-auto md:right-6 md:top-24 md:max-h-[calc(100dvh-7.5rem)] md:w-[360px] lg:w-[380px]"
          aria-label="Space missions"
        >
          <div className="border-b border-white/10 px-5 pb-4 pt-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Award size={13} strokeWidth={1.75} className="text-[#38BDF8]" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#38BDF8]">
                    SPACE MISSIONS
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-medium uppercase tracking-[0.12em] text-[#F8FAFC]">
                  Achievement Log
                </h2>
              </div>
              <button
                type="button"
                onClick={() => toggleMissions(false)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/15 hover:text-[#F8FAFC]"
                aria-label="Close missions panel"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em]">
              <span className="uppercase text-[#94A3B8]">Overall Progress</span>
              <span className="text-[#F8FAFC]">
                {completedCount.toString().padStart(2, '0')} / {MISSIONS.length} · {overallPct}%
              </span>
            </div>
            <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-[#38BDF8] transition-[width] duration-500 ease-out"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>

          <div className="scroll-thin flex-1 overflow-y-auto px-5 py-1">
            <ul className="divide-y divide-white/10">
              {MISSIONS.map((mission) => {
                const Icon = missionIcon(mission.icon);
                const current = Math.min(
                  mission.total,
                  getMissionCurrent(mission, progressState),
                );
                const complete = completedMissions.includes(mission.id);
                const pct = Math.round((current / mission.total) * 100);
                return (
                  <li key={mission.id} className="flex gap-3 py-3.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
                        complete
                          ? 'border-[#818CF8]/50 bg-[#818CF8]/[0.08] text-[#818CF8]'
                          : 'border-white/10 text-[#94A3B8]'
                      }`}
                    >
                      <Icon size={16} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-[11px] font-medium uppercase tracking-[0.1em] text-[#F8FAFC]">
                          {mission.title}
                        </h3>
                        {complete ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#818CF8]/40 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-[#818CF8]">
                            <Check size={9} strokeWidth={2} />
                            Complete
                          </span>
                        ) : (
                          <span className="shrink-0 font-mono text-[10px] text-[#94A3B8]">
                            {current}/{mission.total}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#94A3B8]">
                        {mission.description}
                      </p>
                      <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-[#38BDF8] transition-[width] duration-500 ease-out"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function ToastItem({ mission }: { mission: Mission }) {
  const dismissToast = useUniverseStore((s) => s.dismissToast);

  useEffect(() => {
    const timer = window.setTimeout(() => dismissToast(mission.id), 5500);
    return () => window.clearTimeout(timer);
  }, [mission.id, dismissToast]);

  const Icon = missionIcon(mission.icon);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="glass-panel pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3"
      role="status"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#38BDF8]/45 text-[#38BDF8]">
        <Icon size={16} strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#38BDF8]">
            MISSION COMPLETE
          </span>
          <button
            type="button"
            onClick={() => dismissToast(mission.id)}
            className="text-[#475569] transition-colors hover:text-[#F8FAFC]"
            aria-label="Dismiss notification"
          >
            <X size={13} strokeWidth={1.75} />
          </button>
        </div>
        <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[#F8FAFC]">
          {mission.title}
        </p>
        <p className="mt-0.5 text-[11px] leading-snug text-[#94A3B8]">{mission.description}</p>
      </div>
    </motion.div>
  );
}

export function MissionToasts() {
  const toasts = useUniverseStore((s) => s.toasts);

  return (
    <div className="pointer-events-none fixed inset-x-3 top-32 z-50 flex flex-col gap-2 md:inset-x-auto md:bottom-24 md:left-6 md:top-auto md:w-[320px]">
      <AnimatePresence initial={false}>
        {toasts.slice(-3).map((mission) => (
          <ToastItem key={mission.id} mission={mission} />
        ))}
      </AnimatePresence>
    </div>
  );
}
