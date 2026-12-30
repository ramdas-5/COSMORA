'use client';

import { motion } from 'framer-motion';

export default function LoadingScreen({ progress }: { progress: number }) {
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#03050A]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeOut' } }}
    >
      <div className="flex flex-col items-center px-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-[#475569]">
          UNIVERSE EXPLORATION INSTRUMENT
        </span>
        <h1
          className="mt-5 text-4xl font-light uppercase tracking-[0.32em] text-[#F8FAFC] sm:text-6xl"
          style={{ paddingLeft: '0.32em' }}
        >
          COSMORA
        </h1>
        <div className="mt-8 flex items-center gap-3">
          <span className="inline-block h-1 w-1 animate-pulse rounded-full bg-[#38BDF8]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#94A3B8]">
            INITIALIZING UNIVERSE...
          </span>
        </div>
        <div className="mt-6 h-[2px] w-56 overflow-hidden bg-white/[0.08]">
          <div
            className="h-full bg-[#38BDF8] transition-[width] duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-3 flex w-56 items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#475569]">
          <span>LOADING ASSETS</span>
          <span className="text-[#94A3B8]">{pct.toString().padStart(3, '0')}%</span>
        </div>
      </div>
    </motion.div>
  );
}
