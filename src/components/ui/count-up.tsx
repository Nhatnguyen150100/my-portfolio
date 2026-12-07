'use client';

import { formatStat, parseStat } from '@/lib/stat';
import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

type CountUpProps = {
  /** Final display value, e.g. "4+" or "$1.5k". */
  value: string;
  /** Seconds. */
  duration?: number;
  /** Seconds to wait before counting (e.g. while a parent fades in). */
  delay?: number;
};

/**
 * Counts from 0 to `value` the first time it scrolls into view.
 * SSR and reduced-motion render the final value directly; screen readers
 * always get the final value via the sr-only copy.
 */
export function CountUp({ value, duration = 1.2, delay = 0 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const parsed = parseStat(value);
    if (!parsed || !inView || reduce) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, parsed.value, {
      duration,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(formatStat(parsed, latest)),
    });
    return () => controls.stop();
  }, [value, duration, delay, inView, reduce]);

  return (
    <>
      <span ref={ref} aria-hidden className="tabular-nums">
        {display}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
