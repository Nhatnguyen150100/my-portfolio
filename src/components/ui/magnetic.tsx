'use client';

import { magneticOffset } from '@/lib/magnetic';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import type * as React from 'react';
import { useEffect, useRef, useState } from 'react';

type MagneticProps = {
  children: React.ReactNode;
  /** Fraction of pointer distance to follow. */
  strength?: number;
  /** Max offset in px. */
  max?: number;
};

/**
 * Pulls its child slightly toward the cursor. The outer element is the
 * static hit/measure box; only the inner element moves, so measuring never
 * feeds back into the transform. Disabled for touch and reduced motion.
 */
export function Magnetic({
  children,
  strength = 0.3,
  max = 12,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 250, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 250, damping: 18, mass: 0.4 });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setFinePointer(mq.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setFinePointer(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const enabled = finePointer && !reduce;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!enabled || !el) return;
    const rect = el.getBoundingClientRect();
    const offset = magneticOffset(
      event.clientX - (rect.left + rect.width / 2),
      event.clientY - (rect.top + rect.height / 2),
      strength,
      max,
    );
    x.set(offset.x);
    y.set(offset.y);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={ref}
      className="inline-flex"
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
    >
      <motion.div className="inline-flex" style={{ x: springX, y: springY }}>
        {children}
      </motion.div>
    </div>
  );
}
