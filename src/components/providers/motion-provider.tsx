'use client';

import { MotionConfig } from 'motion/react';
import type * as React from 'react';

/**
 * Makes every `motion` animation respect the OS "reduce motion" setting:
 * transform/layout animations are skipped, opacity fades still run.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
