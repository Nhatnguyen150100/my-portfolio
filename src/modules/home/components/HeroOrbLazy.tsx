'use client';

import { type DeviceSignals, shouldRender3D } from '@/lib/capabilities';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

// `ssr: false` is only allowed inside a Client Component (Next 16 docs:
// guides/lazy-loading). This keeps three.js out of the initial bundle.
const HeroOrb = dynamic(() => import('./HeroOrb').then((mod) => mod.HeroOrb), {
  ssr: false,
  loading: () => null,
});

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

function readDeviceSignals(webgl: boolean): DeviceSignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)')
      .matches,
    saveData: nav.connection?.saveData === true,
    webgl,
    viewportWidth: window.innerWidth,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
  };
}

/**
 * Mounts the WebGL orb only on capable devices, and only once the browser
 * is idle so it never competes with the hero's LCP.
 */
export function HeroOrbLazy({ className }: { className?: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Cheap signals first; only probe WebGL (creates a context) if they pass.
    if (!shouldRender3D(readDeviceSignals(true))) return;
    if (!hasWebGL()) return;
    // Safari lacks requestIdleCallback. Use a typeof check, not `in`: `in`
    // would narrow `window` to `never` in the fallback branch.
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setEnabled(true), {
        timeout: 2500,
      });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => setEnabled(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setEnabled(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!enabled) return null;
  return (
    <HeroOrb className={cn('animate-in fade-in duration-1000', className)} />
  );
}
