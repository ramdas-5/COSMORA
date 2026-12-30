'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Settings, X } from 'lucide-react';
import { useUniverseStore } from '@/store/universeStore';
import type { Quality } from '@/types/universe';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const QUALITY_OPTIONS: Array<{ id: Quality; label: string; hint: string }> = [
  { id: 'low', label: 'Low', hint: 'Best for older devices' },
  { id: 'medium', label: 'Medium', hint: 'Balanced detail' },
  { id: 'high', label: 'High', hint: 'Full visual detail' },
];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60 ${
        checked ? 'border-[#38BDF8]/60 bg-[#38BDF8]/20' : 'border-white/15 bg-white/[0.03]'
      }`}
    >
      <span
        className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full transition-all duration-200 ${
          checked ? 'left-[18px] bg-[#38BDF8]' : 'left-[3px] bg-[#94A3B8]'
        }`}
      />
    </button>
  );
}

export default function SettingsModal() {
  const isOpen = useUniverseStore((s) => s.isSettingsOpen);
  const toggleSettings = useUniverseStore((s) => s.toggleSettings);
  const orbitSpeed = useUniverseStore((s) => s.orbitSpeed);
  const setOrbitSpeed = useUniverseStore((s) => s.setOrbitSpeed);
  const showOrbits = useUniverseStore((s) => s.showOrbits);
  const setShowOrbits = useUniverseStore((s) => s.setShowOrbits);
  const quality = useUniverseStore((s) => s.quality);
  const setQuality = useUniverseStore((s) => s.setQuality);
  const soundEnabled = useUniverseStore((s) => s.soundEnabled);
  const toggleSound = useUniverseStore((s) => s.toggleSound);
  const resetProgress = useUniverseStore((s) => s.resetProgress);

  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) setConfirmReset(false);
  }, [isOpen]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && useUniverseStore.getState().isSettingsOpen) {
        useUniverseStore.getState().toggleSettings(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const qualityHint =
    QUALITY_OPTIONS.find((option) => option.id === quality)?.hint ?? 'Full visual detail';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="settings-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050A]/70 px-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          onClick={() => toggleSettings(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Settings"
        >
          <motion.div
            className="glass-panel w-full max-w-md rounded-xl p-6"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Settings size={13} strokeWidth={1.75} className="text-[#38BDF8]" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#38BDF8]">
                    INSTRUMENT CONTROLS
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-medium uppercase tracking-[0.12em] text-[#F8FAFC]">
                  Settings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => toggleSettings(false)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/15 hover:text-[#F8FAFC]"
                aria-label="Close settings"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>

            <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
              {/* Orbit speed */}
              <div className="py-4">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="orbit-speed"
                    className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#F8FAFC]"
                  >
                    Orbit Speed
                  </label>
                  <span className="font-mono text-[11px] text-[#94A3B8]">
                    {orbitSpeed.toFixed(2)}×
                  </span>
                </div>
                <input
                  id="orbit-speed"
                  type="range"
                  min={0.25}
                  max={3}
                  step={0.05}
                  value={orbitSpeed}
                  onChange={(e) => setOrbitSpeed(Number(e.target.value))}
                  className="cosmo-range mt-4"
                />
                <div className="mt-2 flex justify-between font-mono text-[9px] tracking-[0.14em] text-[#475569]">
                  <span>0.25×</span>
                  <span>1.00×</span>
                  <span>3.00×</span>
                </div>
              </div>

              {/* Orbit lines */}
              <div className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#F8FAFC]">
                    Orbit Lines
                  </p>
                  <p className="mt-1 text-[11px] text-[#94A3B8]">
                    Show faint orbital paths around the Sun.
                  </p>
                </div>
                <Toggle checked={showOrbits} onChange={setShowOrbits} label="Toggle orbit lines" />
              </div>

              {/* Quality */}
              <div className="py-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#F8FAFC]">
                    Render Quality
                  </p>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#475569]">
                    {qualityHint}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-1.5">
                  {QUALITY_OPTIONS.map((option) => {
                    const active = option.id === quality;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setQuality(option.id)}
                        className={`rounded-md border px-2 py-2 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60 ${
                          active
                            ? 'border-[#38BDF8]/45 bg-[#38BDF8]/10 text-[#F8FAFC]'
                            : 'border-white/10 text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]'
                        }`}
                        aria-pressed={active}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sound */}
              <div className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#F8FAFC]">
                    Ambient Sound
                  </p>
                  <p className="mt-1 text-[11px] text-[#94A3B8]">
                    Procedural deep-space drone and telemetry clicks.
                  </p>
                </div>
                <Toggle checked={soundEnabled} onChange={() => toggleSound()} label="Toggle ambient sound" />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-[11px] leading-snug text-[#475569]">
                Progress is saved in this browser.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (confirmReset) {
                    resetProgress();
                    setConfirmReset(false);
                  } else {
                    setConfirmReset(true);
                  }
                }}
                className={`shrink-0 rounded-md border px-3 py-2 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60 ${
                  confirmReset
                    ? 'border-[#38BDF8] bg-[#38BDF8]/[0.14] text-[#F8FAFC]'
                    : 'border-white/10 text-[#94A3B8] hover:border-white/30 hover:text-[#F8FAFC]'
                }`}
              >
                {confirmReset ? 'Confirm Reset' : 'Reset Progress'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
