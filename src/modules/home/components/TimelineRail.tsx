'use client';

import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import type * as React from 'react';
import { useRef } from 'react';

/**
 * Timeline list whose left rail fills with the accent gradient as the user
 * scrolls through it. Reduced motion shows the rail fully filled.
 */
export function TimelineRail({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 75%', 'end 55%'],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  return (
    <div ref={ref} className="relative mt-6">
      <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-border" />
      <motion.span
        aria-hidden
        className="absolute inset-y-0 left-0 w-px origin-top bg-gradient-to-b from-accent-cyan to-accent-magenta"
        style={{ scaleY: reduce ? 1 : scaleY }}
      />
      <ol className="pl-6">{children}</ol>
    </div>
  );
}
