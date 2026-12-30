'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, X } from 'lucide-react';
import { useUniverseStore } from '@/store/universeStore';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CONTROLS: Array<{ key: string; action: string }> = [
  { key: 'Drag', action: 'Orbit the camera' },
  { key: 'Scroll / Pinch', action: 'Zoom in and out' },
  { key: 'Click body', action: 'Inspect a planet, moon or object' },
  { key: 'Ctrl / Cmd + K', action: 'Open global search' },
  { key: 'Esc', action: 'Close panels and overlays' },
];

export default function AboutModal() {
  const isOpen = useUniverseStore((s) => s.isAboutOpen);
  const toggleAbout = useUniverseStore((s) => s.toggleAbout);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && useUniverseStore.getState().isAboutOpen) {
        useUniverseStore.getState().toggleAbout(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="about-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050A]/70 px-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          onClick={() => toggleAbout(false)}
          role="dialog"
          aria-modal="true"
          aria-label="About COSMORA"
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
                  <Info size={13} strokeWidth={1.75} className="text-[#38BDF8]" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#38BDF8]">
                    UNIVERSE EXPLORATION INSTRUMENT
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-medium uppercase tracking-[0.2em] text-[#F8FAFC]">
                  About Cosmora
                </h2>
              </div>
              <button
                type="button"
                onClick={() => toggleAbout(false)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/15 hover:text-[#F8FAFC]"
                aria-label="Close about"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>

            <div className="scroll-thin mt-5 max-h-[60vh] overflow-y-auto pr-1">
              <p className="text-[13px] leading-relaxed text-[#94A3B8]">
                COSMORA is a real-time, interactive 3D atlas of the universe. It renders the
                Solar System, close-up planet views, and deep-space objects directly in WebGL
                with procedural textures and zero external assets.
              </p>

              <div className="mt-5 border-t border-white/10 pt-4">
                <h3 className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#475569]">
                  WHAT YOU CAN EXPLORE
                </h3>
                <ul className="mt-3 space-y-2">
                  {[
                    'The Sun, eight planets, Saturn\u2019s rings and Earth\u2019s Moon with live orbits.',
                    'Close-up planet mode with orbital camera tracking.',
                    'Galaxy Explorer: Milky Way, Andromeda, a nebula, a black hole, an asteroid, a comet and the Moon.',
                    'Eleven auto-tracked missions with achievement badges saved on this device.',
                  ].map((line) => (
                    <li key={line} className="flex gap-2.5 text-xs leading-relaxed text-[#94A3B8]">
                      <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[#38BDF8]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <h3 className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#475569]">
                  CONTROLS
                </h3>
                <div className="mt-2 divide-y divide-white/10">
                  {CONTROLS.map((control) => (
                    <div key={control.key} className="flex items-center justify-between gap-4 py-2.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F8FAFC]">
                        {control.key}
                      </span>
                      <span className="text-right text-[11px] text-[#94A3B8]">{control.action}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <h3 className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#475569]">
                  BUILT WITH
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                  Three.js · React Three Fiber · GSAP · Framer Motion · Zustand · Procedural Web
                  Audio. Planetary sizes and distances are visually compressed for exploration.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleAbout(false)}
              className="mt-6 inline-flex w-full items-center justify-center rounded-md border border-[#38BDF8] bg-white/[0.02] px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F8FAFC] transition-colors hover:bg-[#38BDF8]/[0.14]"
            >
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
