'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useUniverseStore } from '@/store/universeStore';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function Controls() {
  const activeSection = useUniverseStore((s) => s.activeSection);
  const isPaused = useUniverseStore((s) => s.isPaused);
  const togglePause = useUniverseStore((s) => s.togglePause);
  const resetCamera = useUniverseStore((s) => s.resetCamera);

  const visible = activeSection === 'solar-system' || activeSection === 'explore-planet';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="controls"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="glass-panel fixed left-3 top-[4.5rem] z-30 flex items-center gap-0.5 rounded-lg p-1 md:bottom-6 md:left-6 md:top-auto"
        >
          <button
            type="button"
            onClick={togglePause}
            className="inline-flex h-8 items-center gap-2 rounded-md px-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#94A3B8] transition-colors hover:bg-white/[0.05] hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60"
            aria-label={isPaused ? 'Resume orbits' : 'Pause orbits'}
            aria-pressed={isPaused}
            title={isPaused ? 'Resume orbits' : 'Pause orbits'}
          >
            {isPaused ? (
              <Play size={14} strokeWidth={1.75} className="text-[#38BDF8]" />
            ) : (
              <Pause size={14} strokeWidth={1.75} />
            )}
            <span className="hidden sm:inline">{isPaused ? 'Play' : 'Pause'}</span>
          </button>
          <span className="h-4 w-px bg-white/10" />
          <button
            type="button"
            onClick={resetCamera}
            className="inline-flex h-8 items-center gap-2 rounded-md px-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#94A3B8] transition-colors hover:bg-white/[0.05] hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/60"
            aria-label="Reset camera"
            title="Reset camera"
          >
            <RotateCcw size={14} strokeWidth={1.75} />
            <span className="hidden sm:inline">Reset View</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
