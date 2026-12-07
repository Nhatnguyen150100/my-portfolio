'use client';

import { pointerToLocal } from '@/lib/pointer';
import { cn } from '@/lib/utils';
import type * as React from 'react';
import { useRef } from 'react';

type SpotlightCardProps = React.ComponentProps<'div'>;

/**
 * Card surface whose border glow follows the mouse. Writes CSS custom
 * properties directly (no React state) so pointer moves never re-render.
 */
export function SpotlightCard({
  className,
  onPointerMove,
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    const el = ref.current;
    if (!el || event.pointerType !== 'mouse') return;
    const { x, y } = pointerToLocal(
      event.clientX,
      event.clientY,
      el.getBoundingClientRect(),
    );
    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={cn('spotlight-card', className)}
      {...props}
    />
  );
}
