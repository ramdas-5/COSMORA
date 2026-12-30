'use client';

import { useEffect, useState } from 'react';
import { useUniverseStore } from '@/store/universeStore';

export interface DevicePerformance {
  isMobile: boolean;
  isLowPower: boolean;
  dpr: [number, number];
  starCount: number;
}

/**
 * Derives adaptive rendering parameters from device capability and the
 * user's quality preference in Settings.
 */
export function useDevicePerformance(): DevicePerformance {
  const quality = useUniverseStore((s) => s.quality);
  const [isMobile, setIsMobile] = useState(false);
  const [isLowPower, setIsLowPower] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const cores = navigator.hardwareConcurrency ?? 4;
    const update = () => setIsMobile(mq.matches);
    update();
    setIsLowPower(cores <= 4);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  let dpr: [number, number];
  if (quality === 'high') {
    dpr = isMobile ? [1, 1.75] : [1, 2];
  } else if (quality === 'medium') {
    dpr = [1, 1.5];
  } else {
    dpr = [1, 1];
  }

  let starCount: number;
  if (quality === 'low') {
    starCount = 1500;
  } else if (quality === 'medium') {
    starCount = isLowPower ? 2200 : 3000;
  } else {
    starCount = isMobile ? 1500 : 5000;
  }

  return { isMobile, isLowPower, dpr, starCount };
}
