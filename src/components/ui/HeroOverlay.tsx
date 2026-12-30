'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Telescope } from 'lucide-react';
import { useUniverseStore } from '@/store/universeStore';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function HeroOverlay() {
  const navigate = useUniverseStore((s) => s.navigate);

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35, ease: EASE } }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(3,5,10,0) 38%, rgba(3,5,10,0.6) 100%)',
        }}
      />

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
        className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#38BDF8]"
      >
        SOLAR SYSTEM · DEEP SPACE · EXPLORATION
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.25, ease: EASE }}
        className="mt-5 text-3xl font-light uppercase tracking-[0.2em] text-[#F8FAFC] sm:text-5xl md:text-6xl"
        style={{ paddingLeft: '0.2em' }}
      >
        EXPLORE THE UNKNOWN
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.35, ease: EASE }}
        className="mt-5 max-w-md text-sm leading-relaxed text-[#94A3B8] md:text-base"
      >
        Fly through a real-time 3D model of the Solar System, inspect eight worlds up close,
        and travel into deep-space objects beyond.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.45, ease: EASE }}
        className="pointer-events-auto mt-9 flex flex-col items-center gap-3 sm:flex-row"
      >
        <button
          type="button"
          onClick={() => navigate('solar-system')}
          className="inline-flex items-center gap-2 rounded-md border border-[#38BDF8] bg-white/[0.02] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8FAFC] transition-colors hover:bg-[#38BDF8]/[0.14] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]"
        >
          Enter Solar System
          <ArrowRight size={14} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => navigate('galaxy-explorer')}
          className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-transparent px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8FAFC] transition-colors hover:border-white/30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
        >
          <Telescope size={14} strokeWidth={1.75} />
          Explore Deep Space
        </button>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.7 }}
        className="absolute bottom-24 hidden font-mono text-[10px] uppercase tracking-[0.3em] text-[#475569] sm:block"
      >
        Drag to orbit · Scroll to zoom · Click a planet
      </motion.p>
    </motion.div>
  );
}
