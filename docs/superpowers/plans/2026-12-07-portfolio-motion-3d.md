# Portfolio Motion & 3D Accent Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a restrained "Motion-Driven + Minimalism / Aurora" layer to the portfolio — mono accent font, aurora hero background, count-up stats, spotlight bento project grid, scroll-filled timeline, magnetic CTA, and one lazy-loaded WebGL orb in the hero — without hurting LCP or accessibility.

**Architecture:** Every effect is an isolated client component or CSS class. Any non-trivial math lives in a dependency-free pure module (`src/lib/*.ts`, `src/modules/home/lib/*.ts`) that is unit-tested with Node's built-in test runner. The 3D orb is code-split with `next/dynamic({ ssr: false })` inside a client wrapper, gated by a tested `shouldRender3D()` capability check, mounted only on browser idle, and paused when off-screen.

**Tech Stack:** Next.js 16.3 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS v4, `motion` 12, `three` 0.187, `@react-three/fiber` 9.8, Biome 1.9, Node 24 `node --test`.

**Spec:** No separate spec file. The design brief is inline below; it comes from the ui-ux-pro-max review on 2026-12-07 (product type "Portfolio/Personal" → Motion-Driven + Minimalism, secondary Aurora UI; "3D & Hyperrealism" rated high-cost / high-a11y-risk, so 3D is limited to one decorative accent).

## Design Brief (source of truth for this plan)

| Area | Effect | Implementation |
|---|---|---|
| Typography | JetBrains Mono for eyebrows, tags, dates | `next/font/google`, Tailwind `font-mono` token |
| Hero background | Slow aurora gradient replacing the static magenta blob | Pure CSS `@keyframes`, transform-only, no `filter: blur` |
| Hero stats | Numbers count up on first view | `motion` `animate()` + `useInView` |
| Projects | Bento grid (featured + halves) with pointer spotlight border | CSS custom props `--spot-x/--spot-y` + `radial-gradient` |
| Experience | Timeline rail fills with gradient as you scroll | `motion` `useScroll` + `useSpring` → `scaleY` |
| Primary CTA | Magnetic pull toward cursor (fine pointers only) | `motion` springs |
| Hero 3D | One shader orb behind the portrait, desktop only | `three` + `@react-three/fiber`, lazy, idle-mounted |

## Global Constraints

- Do not add dependencies. `three`, `@react-three/fiber` and `@types/three` are already installed. Tests use Node's built-in `node:test`, with no Vitest or Jest.
- Pure modules under test must have **zero imports** from `@/…` aliases and use only erasable TypeScript syntax: no `enum`, no `namespace`, no constructor parameter properties. Node runs them via type stripping.
- Test files import the module under test with a **relative path including `.ts`**, e.g. `import { parseStat } from './stat.ts';`.
- Every animation must respect `prefers-reduced-motion`. The app is wrapped in `<MotionConfig reducedMotion="user">` (`src/components/providers/motion-provider.tsx`), but scroll-linked values and CSS keyframes need explicit handling.
- Animate only `transform` and `opacity`. Never animate `width`, `height`, `top`, `left` or `filter`.
- At most 1–2 animated focal points per viewport. No infinite decorative loops except the aurora, which is ≥20s per cycle and disabled under reduced motion.
- Decorative visuals get `aria-hidden`. Hover-only effects must leave the element fully usable on touch.
- Code style follows Biome (`biome.json`): single quotes, semicolons, trailing commas, 80-column lines. Run `pnpm check` before each commit.
- Per-task gate, all must pass: `pnpm test && pnpm exec tsc --noEmit && pnpm lint`.
- Next.js 16 rule (from `node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`): `next/dynamic` with `ssr: false` is **only allowed inside a Client Component**.
- Never commit `.env*` files.

## Before You Start

The working tree has uncommitted changes from the previous improvement round (SEO, images, header/footer, contact form) plus the `three` install. Ask the user to confirm, then commit them as their own commit before Task 1:

```bash
git add -A && git commit -m "feat: SEO metadata, WebP images, skills grid, header/footer and contact hardening"
```

## File Structure

| File | Status | Responsibility |
|---|---|---|
| `package.json` | Modify | Add `test` script |
| `tsconfig.json` | Modify | `allowImportingTsExtensions` so tests can import `./x.ts` |
| `src/lib/fonts.ts` | Modify | Add JetBrains Mono |
| `src/app/layout.tsx` | Modify | Attach mono font variable |
| `src/app/globals.css` | Modify | `--font-mono` token, `.aurora`, `.spotlight-card` |
| `src/lib/stat.ts` (+ `.test.ts`) | Create | Parse and format stat strings like `4+`, `$1.5k` |
| `src/components/ui/count-up.tsx` | Create | Count-up number, reduced-motion safe |
| `src/lib/pointer.ts` (+ `.test.ts`) | Create | Clamp a pointer position into element-local coordinates |
| `src/components/ui/spotlight-card.tsx` | Create | Card surface with pointer-tracking spotlight border |
| `src/modules/home/lib/bento.ts` (+ `.test.ts`) | Create | Decide featured/half size per project index |
| `src/modules/home/components/ProjectBentoCard.tsx` | Create | Project card for the bento grid |
| `src/modules/home/components/ProjectCard.tsx` | Delete | Replaced by `ProjectBentoCard` |
| `src/modules/home/sections/WorkSection.tsx` | Modify | Render bento grid |
| `src/modules/home/components/TimelineRail.tsx` | Create | `<ol>` with scroll-filled gradient rail |
| `src/modules/home/sections/ExperienceSection.tsx` | Modify | Use `TimelineRail`, mono dates/tags |
| `src/lib/magnetic.ts` (+ `.test.ts`) | Create | Clamped magnetic offset math |
| `src/components/ui/magnetic.tsx` | Create | Magnetic wrapper for any child |
| `src/lib/capabilities.ts` (+ `.test.ts`) | Create | `shouldRender3D()` decision |
| `src/modules/home/components/HeroOrb.tsx` | Create | R3F canvas and shader orb (heavy, lazy) |
| `src/modules/home/components/HeroOrbLazy.tsx` | Create | Client gate: capability check → idle → dynamic import |
| `src/modules/home/sections/HeroSection.tsx` | Modify | Aurora, CountUp, Magnetic, HeroOrbLazy |
| `src/modules/home/data/portfolio.ts` | Modify | `countUp` flag on stats |
| `src/components/ui/section-heading.tsx` | Modify | Mono eyebrow |
| `src/modules/home/sections/AboutSection.tsx` | Modify | Mono skill chips |

---

### Task 1: JetBrains Mono accent font

**Files:**
- Modify: `src/lib/fonts.ts`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css` (inside `@theme inline { … }`)
- Modify: `src/components/ui/section-heading.tsx`
- Modify: `src/modules/home/sections/ExperienceSection.tsx`
- Modify: `src/modules/home/sections/AboutSection.tsx`

**Interfaces:**
- Produces: export `jetbrainsMono` from `@/lib/fonts`; Tailwind utility `font-mono` resolving to JetBrains Mono. Tasks 5 and 6 use `font-mono`.

This task is visual only, so there is no unit test. The gate is typecheck, lint, build and a visual check.

- [ ] **Step 1: Add the font**

In `src/lib/fonts.ts` replace the import line and append the new export:

```ts
import { Inter, JetBrains_Mono, Josefin_Sans } from 'next/font/google';
```

```ts
// Mono accent — eyebrows, tags and dates. Gives the "developer" texture
// without touching body copy readability.
export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  weight: ['400', '500', '600'],
});
```

- [ ] **Step 2: Attach the variable in the layout**

In `src/app/layout.tsx`:

```ts
import { inter, jetbrainsMono, josefinSans } from '@/lib/fonts';
```

and change the `<html>` element to:

```tsx
<html
  lang="en"
  className={`${josefinSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
>
```

- [ ] **Step 3: Register the Tailwind token**

In `src/app/globals.css`, inside `@theme inline { … }`, directly under the `--font-sans:` line, add:

```css
  --font-mono: var(--font-jetbrains), ui-monospace, SFMono-Regular, Menlo,
    monospace;
```

- [ ] **Step 4: Apply `font-mono` to the accent text**

`src/components/ui/section-heading.tsx`, eyebrow span:

```tsx
<span className="text-gradient font-mono text-[13px] font-semibold uppercase tracking-[0.15em]">
```

`src/modules/home/sections/ExperienceSection.tsx`, inside `TimelineRow`:

```tsx
<p className="text-gradient font-mono text-[13px] font-semibold">
  {item.period}
</p>
```

and the tag `<li>`:

```tsx
className="rounded-full border border-border bg-surface-strong/40 px-2.5 py-0.5 font-mono text-[11.5px] text-hint"
```

`src/modules/home/sections/AboutSection.tsx`, skill chip `<li>`:

```tsx
className="rounded-full border border-border bg-surface-strong/50 px-3 py-1 font-mono text-[12.5px] text-muted"
```

- [ ] **Step 5: Gate**

Run: `pnpm check && pnpm exec tsc --noEmit && pnpm build`
Expected: Biome "No fixes applied" or only formatting fixes, no TS errors, build lists route `/`.

- [ ] **Step 6: Visual check**

Run `pnpm dev`, open http://localhost:3000. Expected: section eyebrows such as "01 — ABOUT", timeline dates and skill/tag chips render in a monospace face; headings and body text are unchanged.

- [ ] **Step 7: Commit**

```bash
git add src/lib/fonts.ts src/app/layout.tsx src/app/globals.css src/components/ui/section-heading.tsx src/modules/home/sections/ExperienceSection.tsx src/modules/home/sections/AboutSection.tsx
git commit -m "feat: add JetBrains Mono accent font for eyebrows, tags and dates"
```

---

### Task 2: Aurora hero background

**Files:**
- Modify: `src/app/globals.css` (append)
- Modify: `src/modules/home/sections/HeroSection.tsx`

**Interfaces:**
- Produces: CSS class `.aurora`, an absolutely positioned decorative layer meant to sit inside an `overflow-hidden` parent.

Visual only, so there is no unit test.

- [ ] **Step 1: Add the CSS**

Append to `src/app/globals.css`:

```css
/*
  Aurora — two soft gradient lobes drifting slowly behind the hero.
  Softness comes from the gradients themselves: no `filter: blur`, which
  would force a full re-raster every frame. Transform-only keyframes stay
  on the compositor. Disabled entirely under reduced motion.
*/
.aurora {
  position: absolute;
  inset: -20%;
  pointer-events: none;
  opacity: 0.6;
}

.aurora::before,
.aurora::after {
  content: "";
  position: absolute;
  border-radius: 9999px;
  will-change: transform;
}

.aurora::before {
  width: 60%;
  height: 60%;
  top: 0;
  right: 5%;
  background: radial-gradient(
    circle,
    rgba(174, 12, 167, 0.55) 0%,
    rgba(174, 12, 167, 0.18) 35%,
    transparent 65%
  );
  animation: aurora-a 22s ease-in-out infinite alternate;
}

.aurora::after {
  width: 50%;
  height: 55%;
  bottom: 5%;
  left: 10%;
  background: radial-gradient(
    circle,
    rgba(93, 255, 255, 0.22) 0%,
    rgba(93, 255, 255, 0.08) 35%,
    transparent 65%
  );
  animation: aurora-b 28s ease-in-out infinite alternate;
}

@keyframes aurora-a {
  from {
    transform: translate3d(0, 0, 0) scale(1);
  }
  to {
    transform: translate3d(-12%, 10%, 0) scale(1.15);
  }
}

@keyframes aurora-b {
  from {
    transform: translate3d(0, 0, 0) scale(1.1);
  }
  to {
    transform: translate3d(14%, -8%, 0) scale(0.95);
  }
}

@media (prefers-reduced-motion: reduce) {
  .aurora::before,
  .aurora::after {
    animation: none;
  }
}
```

- [ ] **Step 2: Swap the static blob for the aurora**

In `src/modules/home/sections/HeroSection.tsx`, replace the first decorative div (the one with `-top-40 right-0 h-195 w-190 … blur-[120px]` and the inline magenta `radial-gradient` style) with:

```tsx
<div aria-hidden className="aurora" />
```

Keep the `.hero-grid` div and the portrait glow unchanged.

- [ ] **Step 3: Gate**

Run: `pnpm check && pnpm exec tsc --noEmit && pnpm build`
Expected: all pass.

- [ ] **Step 4: Visual and performance check**

`pnpm dev`, open the hero.
- Expected: the magenta and cyan glows drift slowly; one cycle takes about 20s or more.
- DevTools → Rendering → "Emulate CSS prefers-reduced-motion: reduce". Expected: the glows stop moving.
- DevTools → Performance, record 5s idle. Expected: no long "Paint" entries each frame, only "Composite Layers".

- [ ] **Step 5: Commit**

```bash
git add src/app/globals.css src/modules/home/sections/HeroSection.tsx
git commit -m "feat: replace static hero glow with slow aurora background"
```

---

### Task 3: Test harness + count-up stats

**Files:**
- Modify: `package.json` (`scripts`)
- Modify: `tsconfig.json` (`compilerOptions`)
- Create: `src/lib/stat.ts`
- Test: `src/lib/stat.test.ts`
- Create: `src/components/ui/count-up.tsx`
- Modify: `src/modules/home/data/portfolio.ts` (`PROFILE.stats`)
- Modify: `src/modules/home/sections/HeroSection.tsx` (stats `<dd>`)

**Interfaces:**
- Produces:
  - `pnpm test` script, used by every later task.
  - `type ParsedStat = { value: number; prefix: string; suffix: string; decimals: number }`
  - `parseStat(raw: string): ParsedStat | null`
  - `formatStat(stat: ParsedStat, current: number): string`
  - `<CountUp value: string; duration?: number />` from `@/components/ui/count-up`
  - `PROFILE.stats[i].countUp: boolean`

- [ ] **Step 1: Add the test script and TS flag**

`package.json` → `"scripts"`, add:

```json
"test": "node --test \"src/**/*.test.ts\""
```

`tsconfig.json` → `"compilerOptions"`, add:

```json
"allowImportingTsExtensions": true,
```

- [ ] **Step 2: Write the failing test**

Create `src/lib/stat.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatStat, parseStat } from './stat.ts';

test('parseStat: integer with suffix', () => {
  assert.deepEqual(parseStat('4+'), {
    value: 4,
    prefix: '',
    suffix: '+',
    decimals: 0,
  });
});

test('parseStat: prefix, decimals and suffix', () => {
  assert.deepEqual(parseStat('$1.5k'), {
    value: 1.5,
    prefix: '$',
    suffix: 'k',
    decimals: 1,
  });
});

test('parseStat: trims surrounding whitespace', () => {
  assert.equal(parseStat('  12 ')?.value, 12);
});

test('parseStat: non-numeric returns null', () => {
  assert.equal(parseStat('N/A'), null);
});

test('parseStat: grouped numbers are unsupported and return null', () => {
  assert.equal(parseStat('1,000'), null);
});

test('formatStat: rounds to the stat precision', () => {
  const stat = parseStat('4+');
  assert.ok(stat);
  assert.equal(formatStat(stat, 2.6), '3+');
});

test('formatStat: keeps decimals and affixes', () => {
  const stat = parseStat('$1.5k');
  assert.ok(stat);
  assert.equal(formatStat(stat, 0.74), '$0.7k');
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `pnpm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/lib/stat.ts`.

- [ ] **Step 4: Implement `stat.ts`**

Create `src/lib/stat.ts`:

```ts
/** A display stat split into an animatable number and its fixed affixes. */
export type ParsedStat = {
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
};

// Optional non-digit prefix, one plain number, optional non-digit suffix.
// Grouped numbers like "1,000" intentionally do not match.
const STAT_RE = /^(\D*?)(\d+(?:\.\d+)?)(\D*)$/;

export function parseStat(raw: string): ParsedStat | null {
  const match = STAT_RE.exec(raw.trim());
  if (!match) return null;
  const [, prefix, num, suffix] = match;
  const decimals = num.includes('.') ? num.split('.')[1].length : 0;
  return { value: Number(num), prefix, suffix, decimals };
}

export function formatStat(stat: ParsedStat, current: number): string {
  return `${stat.prefix}${current.toFixed(stat.decimals)}${stat.suffix}`;
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `pnpm test`
Expected: `ℹ pass 7`, `ℹ fail 0`.

- [ ] **Step 6: Create the `CountUp` component**

Create `src/components/ui/count-up.tsx`:

```tsx
'use client';

import { formatStat, parseStat } from '@/lib/stat';
import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

type CountUpProps = {
  /** Final display value, e.g. "4+" or "$1.5k". */
  value: string;
  /** Seconds. */
  duration?: number;
};

/**
 * Counts from 0 to `value` the first time it scrolls into view.
 * SSR and reduced-motion render the final value directly; screen readers
 * always get the final value via the sr-only copy.
 */
export function CountUp({ value, duration = 1.2 }: CountUpProps) {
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
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(formatStat(parsed, latest)),
    });
    return () => controls.stop();
  }, [value, duration, inView, reduce]);

  return (
    <>
      <span ref={ref} aria-hidden className="tabular-nums">
        {display}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
```

- [ ] **Step 7: Flag which stats count**

In `src/modules/home/data/portfolio.ts`, replace the `stats` array inside `PROFILE` with:

```ts
  stats: [
    // A year should not count up from 0.
    { value: '2021', label: 'Shipping software since', countUp: false },
    { value: '3', label: 'Companies', countUp: true },
    { value: '3', label: 'Featured projects', countUp: true },
  ],
```

- [ ] **Step 8: Use it in the hero**

In `src/modules/home/sections/HeroSection.tsx`, add the import:

```ts
import { CountUp } from '@/components/ui/count-up';
```

and replace the `{stat.value}` child of the stats `<dd>` with:

```tsx
{stat.countUp ? <CountUp value={stat.value} /> : stat.value}
```

- [ ] **Step 9: Gate**

Run: `pnpm test && pnpm check && pnpm exec tsc --noEmit && pnpm build`
Expected: all pass.

- [ ] **Step 10: Visual check**

`pnpm dev`. Expected: "3 Companies" and "3 Featured projects" count up once after the hero fades in, and "2021" is static. With reduced-motion emulated, all values appear immediately.

- [ ] **Step 11: Commit**

```bash
git add package.json tsconfig.json src/lib/stat.ts src/lib/stat.test.ts src/components/ui/count-up.tsx src/modules/home/data/portfolio.ts src/modules/home/sections/HeroSection.tsx
git commit -m "feat: count-up hero stats with node:test harness"
```

---

### Task 4: Spotlight card primitive

**Files:**
- Create: `src/lib/pointer.ts`
- Test: `src/lib/pointer.test.ts`
- Create: `src/components/ui/spotlight-card.tsx`
- Modify: `src/app/globals.css` (append)

**Interfaces:**
- Consumes: `pnpm test` (Task 3).
- Produces:
  - `type RectLike = { left: number; top: number; width: number; height: number }`
  - `clamp(value: number, min: number, max: number): number`
  - `pointerToLocal(clientX: number, clientY: number, rect: RectLike): { x: number; y: number }`
  - `<SpotlightCard {...React.ComponentProps<'div'>} />` from `@/components/ui/spotlight-card`, with CSS class `.spotlight-card`. Used by Task 5.

- [ ] **Step 1: Write the failing test**

Create `src/lib/pointer.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clamp, pointerToLocal } from './pointer.ts';

const rect = { left: 100, top: 50, width: 200, height: 120 };

test('clamp: inside range is unchanged', () => {
  assert.equal(clamp(5, 0, 10), 5);
});

test('clamp: below and above range are pinned', () => {
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(42, 0, 10), 10);
});

test('pointerToLocal: converts client coords to element-local', () => {
  assert.deepEqual(pointerToLocal(150, 80, rect), { x: 50, y: 30 });
});

test('pointerToLocal: clamps pointers outside the element', () => {
  assert.deepEqual(pointerToLocal(20, 500, rect), { x: 0, y: 120 });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/lib/pointer.ts`.

- [ ] **Step 3: Implement `pointer.ts`**

Create `src/lib/pointer.ts`:

```ts
export type RectLike = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Client (viewport) coordinates → coordinates inside `rect`, clamped. */
export function pointerToLocal(
  clientX: number,
  clientY: number,
  rect: RectLike,
): { x: number; y: number } {
  return {
    x: clamp(clientX - rect.left, 0, rect.width),
    y: clamp(clientY - rect.top, 0, rect.height),
  };
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm test`
Expected: all tests pass, including the 4 new ones.

- [ ] **Step 5: Add the CSS**

Append to `src/app/globals.css`:

```css
/*
  Spotlight card — a gradient border and soft inner glow that follow the
  mouse via --spot-x / --spot-y (set by <SpotlightCard>). On touch devices
  (no hover) a static glow is shown so cards still look finished.
*/
.spotlight-card {
  position: relative;
  isolation: isolate;
  border-radius: 1.25rem;
  border: 1px solid var(--border);
  background: color-mix(in oklab, var(--surface) 55%, transparent);
}

.spotlight-card::before {
  content: "";
  position: absolute;
  inset: -1px;
  z-index: 1;
  border-radius: inherit;
  padding: 1px;
  background: radial-gradient(
    360px circle at var(--spot-x, 50%) var(--spot-y, 0%),
    rgba(93, 255, 255, 0.7),
    rgba(174, 12, 167, 0.45) 40%,
    transparent 70%
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 300ms ease;
  pointer-events: none;
}

.spotlight-card::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: radial-gradient(
    500px circle at var(--spot-x, 50%) var(--spot-y, 0%),
    rgba(157, 92, 255, 0.1),
    transparent 60%
  );
  opacity: 0;
  transition: opacity 300ms ease;
  pointer-events: none;
}

.spotlight-card:hover::before,
.spotlight-card:hover::after,
.spotlight-card:focus-within::before {
  opacity: 1;
}

@media (hover: none) {
  .spotlight-card::before {
    opacity: 0.6;
  }
}
```

- [ ] **Step 6: Create the component**

Create `src/components/ui/spotlight-card.tsx`:

```tsx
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
```

- [ ] **Step 7: Gate**

Run: `pnpm test && pnpm check && pnpm exec tsc --noEmit`
Expected: all pass. The component is not rendered yet; Task 5 wires it in.

- [ ] **Step 8: Commit**

```bash
git add src/lib/pointer.ts src/lib/pointer.test.ts src/components/ui/spotlight-card.tsx src/app/globals.css
git commit -m "feat: add SpotlightCard primitive with pointer-tracking border"
```

---

### Task 5: Bento project grid

**Files:**
- Create: `src/modules/home/lib/bento.ts`
- Test: `src/modules/home/lib/bento.test.ts`
- Create: `src/modules/home/components/ProjectBentoCard.tsx`
- Modify: `src/modules/home/sections/WorkSection.tsx`
- Delete: `src/modules/home/components/ProjectCard.tsx`

**Interfaces:**
- Consumes: `SpotlightCard` (Task 4), `font-mono` (Task 1), `type Project` from `@/modules/home/data/portfolio`.
- Produces:
  - `type BentoSize = 'featured' | 'half'`
  - `getBentoSizes(total: number): BentoSize[]`
  - `<ProjectBentoCard project: Project; size: BentoSize />`

Layout rule: the first project is `featured` (full row). The remaining ones are `half` (two per row). If that leaves an odd one out, the last becomes `featured` so the grid never has a hole.

- [ ] **Step 1: Write the failing test**

Create `src/modules/home/lib/bento.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBentoSizes } from './bento.ts';

test('getBentoSizes: empty list', () => {
  assert.deepEqual(getBentoSizes(0), []);
});

test('getBentoSizes: single project is featured', () => {
  assert.deepEqual(getBentoSizes(1), ['featured']);
});

test('getBentoSizes: two projects are both full-width', () => {
  assert.deepEqual(getBentoSizes(2), ['featured', 'featured']);
});

test('getBentoSizes: three projects = featured + pair', () => {
  assert.deepEqual(getBentoSizes(3), ['featured', 'half', 'half']);
});

test('getBentoSizes: four projects close with a featured row', () => {
  assert.deepEqual(getBentoSizes(4), ['featured', 'half', 'half', 'featured']);
});

test('getBentoSizes: five projects = featured + two pairs', () => {
  assert.deepEqual(getBentoSizes(5), [
    'featured',
    'half',
    'half',
    'half',
    'half',
  ]);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/modules/home/lib/bento.ts`.

- [ ] **Step 3: Implement `bento.ts`**

Create `src/modules/home/lib/bento.ts`:

```ts
export type BentoSize = 'featured' | 'half';

/**
 * Sizes for a 2-column bento grid: first item spans the full row, the rest
 * pair up; an unpaired last item is promoted to full width.
 */
export function getBentoSizes(total: number): BentoSize[] {
  if (total <= 0) return [];
  const sizes: BentoSize[] = ['featured'];
  const rest = total - 1;
  for (let i = 0; i < rest; i++) sizes.push('half');
  if (rest % 2 === 1) sizes[sizes.length - 1] = 'featured';
  return sizes;
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm test`
Expected: all tests pass, including the 6 new ones.

- [ ] **Step 5: Create the card**

Create `src/modules/home/components/ProjectBentoCard.tsx`:

```tsx
import { SpotlightCard } from '@/components/ui/spotlight-card';
import { cn } from '@/lib/utils';
import type { Project } from '@/modules/home/data/portfolio';
import type { BentoSize } from '@/modules/home/lib/bento';
import { ArrowUpRight, Github } from 'lucide-react';
import Image from 'next/image';

type ProjectBentoCardProps = {
  project: Project;
  size: BentoSize;
};

export function ProjectBentoCard({ project, size }: ProjectBentoCardProps) {
  const featured = size === 'featured';

  return (
    <SpotlightCard
      className={cn(
        'group flex h-full flex-col overflow-hidden',
        featured && 'md:grid md:grid-cols-[1.1fr_1fr]',
      )}
    >
      <div
        className={cn(
          'relative aspect-16/9 w-full overflow-hidden',
          featured && 'md:aspect-auto md:h-full md:min-h-80',
        )}
      >
        <Image
          src={project.image}
          alt={`Screenshot of ${project.title}`}
          fill
          sizes={
            featured
              ? '(max-width: 768px) 100vw, 640px'
              : '(max-width: 768px) 100vw, 560px'
          }
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background/70 to-transparent"
        />
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-8">
        <p className="text-gradient font-mono text-[13px] font-medium">
          {project.tag}
        </p>
        <h3 className="mt-2 font-display text-[24px] font-semibold text-foreground md:text-[26px]">
          {project.title}
        </h3>
        <p className="mt-3 text-[15px] leading-[26px] text-muted">
          {project.description}
        </p>

        {project.tech && project.tech.length > 0 ? (
          <ul className="mt-5 flex flex-wrap gap-2">
            {project.tech.map((item) => (
              <li
                key={item}
                className="rounded-full border border-border bg-surface-strong/40 px-3 py-1 font-mono text-[12px] text-hint"
              >
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex gap-5 pt-6">
          {project.links.demo ? (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-6 items-center gap-1.5 text-[15px] font-medium text-foreground/90 transition-colors hover:text-accent-cyan"
            >
              Live Demo
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          ) : null}
          {project.links.github ? (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-6 items-center gap-1.5 text-[15px] font-medium text-muted transition-colors hover:text-foreground"
            >
              <Github className="size-4" aria-hidden />
              Source Code
            </a>
          ) : null}
        </div>
      </div>
    </SpotlightCard>
  );
}
```

- [ ] **Step 6: Render the grid**

Replace the whole body of `src/modules/home/sections/WorkSection.tsx` with:

```tsx
import { Container } from '@/components/layout/Container';
import { FadeIn } from '@/components/ui/fade-in';
import { SectionHeading } from '@/components/ui/section-heading';
import { cn } from '@/lib/utils';
import { ProjectBentoCard } from '@/modules/home/components/ProjectBentoCard';
import { PROJECTS } from '@/modules/home/data/portfolio';
import { getBentoSizes } from '@/modules/home/lib/bento';

export function WorkSection() {
  const sizes = getBentoSizes(PROJECTS.length);

  return (
    <section
      id="work"
      className="relative flex min-h-dvh flex-col justify-center overflow-hidden py-24"
    >
      {/* Ambient glow, offset to the left so the section feels less flat */}
      <div
        aria-hidden
        className="glow-blob pointer-events-none absolute -left-40 top-40 -z-10 h-140 w-140 rounded-full opacity-25 blur-[130px]"
      />
      <Container>
        <FadeIn>
          <SectionHeading
            eyebrow="03 — Projects"
            title="Featured Projects"
            subtitle="A selection of personal projects I've designed and built to explore new ideas and technologies."
            align="left"
          />
        </FadeIn>

        <ul className="mt-14 grid gap-6 md:grid-cols-2">
          {PROJECTS.map((project, index) => (
            <li
              key={project.title}
              className={cn(sizes[index] === 'featured' && 'md:col-span-2')}
            >
              <FadeIn delay={0.05 * (index % 2)} className="h-full">
                <ProjectBentoCard project={project} size={sizes[index]} />
              </FadeIn>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
```

- [ ] **Step 7: Delete the old card**

Run: `grep -rn "ProjectCard'" src || true`
Expected: no remaining import of `@/modules/home/components/ProjectCard`.

Then: `git rm src/modules/home/components/ProjectCard.tsx`

- [ ] **Step 8: Gate**

Run: `pnpm test && pnpm check && pnpm exec tsc --noEmit && pnpm build`
Expected: all pass.

- [ ] **Step 9: Visual check**

`pnpm dev` → Projects section.
- Desktop at 1440px: MyCeph spans the full row with the image on the left and text on the right; the other two sit side by side.
- Moving the mouse over a card makes the gradient border follow the cursor.
- At 375px width: the cards stack, every card shows a faint static border glow, and there is no horizontal scroll.
- Pressing Tab onto a card link lights up that card's border, because of `:focus-within`.

- [ ] **Step 10: Commit**

```bash
git add src/modules/home/lib/bento.ts src/modules/home/lib/bento.test.ts src/modules/home/components/ProjectBentoCard.tsx src/modules/home/sections/WorkSection.tsx
git commit -m "feat: bento project grid with spotlight cards"
```

---

### Task 6: Scroll-filled experience timeline

**Files:**
- Create: `src/modules/home/components/TimelineRail.tsx`
- Modify: `src/modules/home/sections/ExperienceSection.tsx`

**Interfaces:**
- Produces: `<TimelineRail>{children: React.ReactNode}</TimelineRail>`, which renders an `<ol>` with left padding 24px and a 1px rail at x=0.

Scroll-linked and visual, so there is no unit test.

- [ ] **Step 1: Create the rail**

Create `src/modules/home/components/TimelineRail.tsx`:

```tsx
'use client';

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import type * as React from 'react';
import { useRef } from 'react';

/**
 * Timeline list whose left rail fills with the accent gradient as the user
 * scrolls through it. Reduced motion shows the rail fully filled.
 */
export function TimelineRail({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);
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
    <ol ref={ref} className="relative mt-6 pl-6">
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-px bg-border"
      />
      <motion.span
        aria-hidden
        className="absolute inset-y-0 left-0 w-px origin-top bg-gradient-to-b from-accent-cyan to-accent-magenta"
        style={{ scaleY: reduce ? 1 : scaleY }}
      />
      {children}
    </ol>
  );
}
```

- [ ] **Step 2: Use it in the section**

In `src/modules/home/sections/ExperienceSection.tsx`:

1. Add the import:

```ts
import { TimelineRail } from '@/modules/home/components/TimelineRail';
```

2. In `TimelineColumn`, replace

```tsx
<ol className="relative mt-6 border-l border-border pl-6">
  {items.map((item) => (
    <TimelineRow key={`${item.org}-${item.period}`} item={item} />
  ))}
</ol>
```

with

```tsx
<TimelineRail>
  {items.map((item) => (
    <TimelineRow key={`${item.org}-${item.period}`} item={item} />
  ))}
</TimelineRail>
```

3. In `TimelineRow`, the rail is now 1px at x=0 with no border, so re-centre the dot. Change `-left-[31px]` to `-left-[30px]`:

```tsx
<span className="absolute -left-[30px] top-1.5 size-3 rounded-full bg-gradient-accent ring-4 ring-background" />
```

- [ ] **Step 3: Gate**

Run: `pnpm test && pnpm check && pnpm exec tsc --noEmit && pnpm build`
Expected: all pass.

- [ ] **Step 4: Visual check**

`pnpm dev` → Resume section.
- Expected: the grey rail is visible, and a cyan→magenta line grows downward as you scroll, reaching the bottom once the last item is past mid-screen.
- Each dot is centred on the rail.
- With reduced-motion emulated, the rail is fully coloured immediately.

- [ ] **Step 5: Commit**

```bash
git add src/modules/home/components/TimelineRail.tsx src/modules/home/sections/ExperienceSection.tsx
git commit -m "feat: scroll-filled gradient rail on experience timeline"
```

---

### Task 7: Magnetic primary CTA

**Files:**
- Create: `src/lib/magnetic.ts`
- Test: `src/lib/magnetic.test.ts`
- Create: `src/components/ui/magnetic.tsx`
- Modify: `src/modules/home/sections/HeroSection.tsx`

**Interfaces:**
- Consumes: `pnpm test` (Task 3).
- Produces:
  - `magneticOffset(dx: number, dy: number, strength: number, max: number): { x: number; y: number }`
  - `<Magnetic strength?: number; max?: number>{children}</Magnetic>` from `@/components/ui/magnetic`

- [ ] **Step 1: Write the failing test**

Create `src/lib/magnetic.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { magneticOffset } from './magnetic.ts';

test('magneticOffset: no distance → no offset', () => {
  assert.deepEqual(magneticOffset(0, 0, 0.3, 12), { x: 0, y: 0 });
});

test('magneticOffset: scales by strength when under the cap', () => {
  assert.deepEqual(magneticOffset(10, -20, 0.3, 12), { x: 3, y: -6 });
});

test('magneticOffset: caps length at max and keeps direction', () => {
  const { x, y } = magneticOffset(300, 400, 0.3, 12);
  assert.ok(Math.abs(Math.hypot(x, y) - 12) < 1e-9);
  assert.ok(Math.abs(x / y - 300 / 400) < 1e-9);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/lib/magnetic.ts`.

- [ ] **Step 3: Implement `magnetic.ts`**

Create `src/lib/magnetic.ts`:

```ts
/**
 * Offset to apply to a magnetic element given the pointer's distance from
 * its centre. Linear pull by `strength`, length capped at `max` px.
 */
export function magneticOffset(
  dx: number,
  dy: number,
  strength: number,
  max: number,
): { x: number; y: number } {
  const x = dx * strength;
  const y = dy * strength;
  const length = Math.hypot(x, y);
  if (length === 0 || length <= max) return { x, y };
  const k = max / length;
  return { x: x * k, y: y * k };
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm test`
Expected: all tests pass, including the 3 new ones.

- [ ] **Step 5: Create the component**

Create `src/components/ui/magnetic.tsx`:

```tsx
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
export function Magnetic({ children, strength = 0.3, max = 12 }: MagneticProps) {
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
```

- [ ] **Step 6: Wrap the hero CTA**

In `src/modules/home/sections/HeroSection.tsx` add:

```ts
import { Magnetic } from '@/components/ui/magnetic';
```

and wrap only the primary button:

```tsx
<Magnetic>
  <Button asChild>
    <a href="#contact">Contact me</a>
  </Button>
</Magnetic>
```

Leave the secondary outline button unwrapped, so there is only one magnetic element per viewport.

- [ ] **Step 7: Gate**

Run: `pnpm test && pnpm check && pnpm exec tsc --noEmit && pnpm build`
Expected: all pass.

- [ ] **Step 8: Visual check**

`pnpm dev`.
- Desktop: hovering near "Contact me" pulls it at most 12px toward the cursor, and it springs back on leave.
- DevTools device toolbar (touch): no movement.
- Reduced motion: no movement.
- Tab focus ring still visible.

- [ ] **Step 9: Commit**

```bash
git add src/lib/magnetic.ts src/lib/magnetic.test.ts src/components/ui/magnetic.tsx src/modules/home/sections/HeroSection.tsx
git commit -m "feat: magnetic hover on primary hero CTA"
```

---

### Task 8: Lazy WebGL orb in the hero

**Files:**
- Create: `src/lib/capabilities.ts`
- Test: `src/lib/capabilities.test.ts`
- Create: `src/modules/home/components/HeroOrb.tsx`
- Create: `src/modules/home/components/HeroOrbLazy.tsx`
- Modify: `src/modules/home/sections/HeroSection.tsx`

**Interfaces:**
- Consumes: `pnpm test` (Task 3); `three` 0.187, `@react-three/fiber` 9.8 (installed).
- Produces:
  - `type DeviceSignals = { reducedMotion: boolean; saveData: boolean; webgl: boolean; viewportWidth: number; deviceMemory?: number; hardwareConcurrency?: number }`
  - `shouldRender3D(signals: DeviceSignals): boolean`
  - `<HeroOrb className?: string />`, a heavy component that is only imported dynamically
  - `<HeroOrbLazy className?: string />`, a light client gate that is safe to render from the Server Component hero

Decision rule: render 3D only on desktop-width viewports (≥768px) with WebGL, no reduced motion, no Save-Data, and, when the browser reports them, ≥4GB device memory and ≥4 logical cores.

- [ ] **Step 1: Write the failing test**

Create `src/lib/capabilities.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type DeviceSignals, shouldRender3D } from './capabilities.ts';

const capable: DeviceSignals = {
  reducedMotion: false,
  saveData: false,
  webgl: true,
  viewportWidth: 1440,
  deviceMemory: 8,
  hardwareConcurrency: 8,
};

test('shouldRender3D: capable desktop renders', () => {
  assert.equal(shouldRender3D(capable), true);
});

test('shouldRender3D: unknown memory/cores are not disqualifying', () => {
  assert.equal(
    shouldRender3D({
      ...capable,
      deviceMemory: undefined,
      hardwareConcurrency: undefined,
    }),
    true,
  );
});

test('shouldRender3D: reduced motion disables', () => {
  assert.equal(shouldRender3D({ ...capable, reducedMotion: true }), false);
});

test('shouldRender3D: Save-Data disables', () => {
  assert.equal(shouldRender3D({ ...capable, saveData: true }), false);
});

test('shouldRender3D: no WebGL disables', () => {
  assert.equal(shouldRender3D({ ...capable, webgl: false }), false);
});

test('shouldRender3D: mobile width disables', () => {
  assert.equal(shouldRender3D({ ...capable, viewportWidth: 390 }), false);
});

test('shouldRender3D: low memory disables', () => {
  assert.equal(shouldRender3D({ ...capable, deviceMemory: 2 }), false);
});

test('shouldRender3D: few cores disables', () => {
  assert.equal(shouldRender3D({ ...capable, hardwareConcurrency: 2 }), false);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/lib/capabilities.ts`.

- [ ] **Step 3: Implement `capabilities.ts`**

Create `src/lib/capabilities.ts`:

```ts
export type DeviceSignals = {
  reducedMotion: boolean;
  saveData: boolean;
  webgl: boolean;
  viewportWidth: number;
  /** GB, from navigator.deviceMemory (Chromium only). */
  deviceMemory?: number;
  /** navigator.hardwareConcurrency. */
  hardwareConcurrency?: number;
};

const MIN_VIEWPORT = 768;
const MIN_MEMORY_GB = 4;
const MIN_CORES = 4;

/** Whether the decorative WebGL hero orb should be mounted at all. */
export function shouldRender3D(signals: DeviceSignals): boolean {
  if (signals.reducedMotion || signals.saveData || !signals.webgl) {
    return false;
  }
  if (signals.viewportWidth < MIN_VIEWPORT) return false;
  if (
    signals.deviceMemory !== undefined &&
    signals.deviceMemory < MIN_MEMORY_GB
  ) {
    return false;
  }
  if (
    signals.hardwareConcurrency !== undefined &&
    signals.hardwareConcurrency < MIN_CORES
  ) {
    return false;
  }
  return true;
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm test`
Expected: all tests pass, including the 8 new ones.

- [ ] **Step 5: Create the heavy orb component**

Create `src/modules/home/components/HeroOrb.tsx`:

```tsx
'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useInView } from 'motion/react';
import { useMemo, useRef } from 'react';
import { Color, type Mesh, type ShaderMaterial } from 'three';

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying float vWave;

  void main() {
    vec3 p = position;
    float wave =
      sin(p.x * 2.4 + uTime * 0.6) *
      sin(p.y * 2.1 + uTime * 0.5) *
      sin(p.z * 2.7 + uTime * 0.4);
    vWave = wave;
    vNormal = normalize(normalMatrix * normal);
    vec3 displaced = p + normal * wave * 0.18;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vNormal;
  varying float vWave;

  void main() {
    float t = smoothstep(-0.7, 0.7, vWave + vNormal.y * 0.6);
    vec3 color = mix(uColorA, uColorB, t);
    float rim = pow(1.0 - abs(vNormal.z), 2.0);
    color += rim * 0.35;
    gl_FragColor = vec4(color, 0.55 + rim * 0.4);
    #include <colorspace_fragment>
  }
`;

function Orb() {
  const mesh = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new Color('#5dffff') },
      uColorB: { value: new Color('#ae0ca7') },
    }),
    [],
  );

  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta;
    if (mesh.current) {
      mesh.current.rotation.y += delta * 0.15;
      mesh.current.rotation.x += delta * 0.05;
    }
  });

  return (
    <mesh ref={mesh}>
      <icosahedronGeometry args={[1.35, 24]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Decorative shader orb. Import ONLY through <HeroOrbLazy>: this module
 * pulls in three.js. Rendering stops while the hero is off-screen.
 */
export function HeroOrb({ className }: { className?: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapper, { margin: '100px' });

  return (
    <div ref={wrapper} aria-hidden className={className}>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0, 4], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <Orb />
      </Canvas>
    </div>
  );
}
```

- [ ] **Step 6: Create the client gate**

Create `src/modules/home/components/HeroOrbLazy.tsx`:

```tsx
'use client';

import { type DeviceSignals, shouldRender3D } from '@/lib/capabilities';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

// `ssr: false` is only allowed inside a Client Component (Next 16 docs:
// guides/lazy-loading). This keeps three.js out of the initial bundle.
const HeroOrb = dynamic(
  () => import('./HeroOrb').then((mod) => mod.HeroOrb),
  { ssr: false, loading: () => null },
);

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

function readDeviceSignals(): DeviceSignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)')
      .matches,
    saveData: nav.connection?.saveData === true,
    webgl: hasWebGL(),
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
    if (!shouldRender3D(readDeviceSignals())) return;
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

  if (!enabled) return null;
  return (
    <HeroOrb
      className={cn('animate-in fade-in duration-1000', className)}
    />
  );
}
```

- [ ] **Step 7: Place it behind the portrait**

In `src/modules/home/sections/HeroSection.tsx` add:

```ts
import { HeroOrbLazy } from '@/modules/home/components/HeroOrbLazy';
```

Inside the portrait `<FadeIn delay={0.15} y={0} className="relative">`, directly **after** the existing purple glow `<div aria-hidden … -z-10 …>` and **before** the `<div className="relative mx-auto aspect-4/3 …">` that holds the `<Image>`, insert:

```tsx
<HeroOrbLazy className="pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[95%] -translate-x-1/2 -translate-y-1/2" />
```

The CSS glow stays as the static fallback when the orb is not mounted.

- [ ] **Step 8: Gate**

Run: `pnpm test && pnpm check && pnpm exec tsc --noEmit && pnpm build`
Expected: all pass.

- [ ] **Step 9: Verify three.js is NOT in the initial bundle**

Run:

```bash
CHUNK=$(grep -rl "WebGLRenderer" .next/static/chunks | head -1); echo "three chunk: $CHUNK"
grep -c "$(basename "$CHUNK")" .next/server/app/index.html || true
```

Expected: a chunk path is printed, and the count is `0`, meaning `index.html` does not preload the three.js chunk. If the count is greater than 0, check that `HeroOrb` is imported **only** from `HeroOrbLazy.tsx` via `dynamic()`.

- [ ] **Step 10: Visual and runtime check**

`pnpm dev`, desktop at 1440px:
- Expected: about 1–2s after load, a slowly rotating, softly undulating cyan→magenta orb fades in behind the portrait.
- DevTools → Network → JS: the three.js chunk loads after the page `load` event.
- Scroll to Projects. DevTools → Performance monitor: GPU/CPU drop, because rendering stops when `frameloop` becomes `never`.
- Device toolbar at 390px, then reload: no orb, no three.js chunk requested.
- Reduced-motion emulated, then reload: no orb.

- [ ] **Step 11: Commit**

```bash
git add src/lib/capabilities.ts src/lib/capabilities.test.ts src/modules/home/components/HeroOrb.tsx src/modules/home/components/HeroOrbLazy.tsx src/modules/home/sections/HeroSection.tsx
git commit -m "feat: lazy, capability-gated WebGL orb behind hero portrait"
```

---

### Task 9: Final verification pass

**Files:** none, unless a check fails.

- [ ] **Step 1: Full gate**

Run: `pnpm test && pnpm check && pnpm exec tsc --noEmit && pnpm build`
Expected: all tests pass (28 in total: 7 stat, 4 pointer, 6 bento, 3 magnetic, 8 capabilities); Biome clean; build OK.

- [ ] **Step 2: Lighthouse (production build)**

Run `pnpm build && pnpm start`, then Chrome DevTools → Lighthouse → Mobile, Performance + Accessibility.
Expected: Accessibility ≥ 95; Performance ≥ 90; CLS < 0.1. Mobile never loads the orb, so three.js must not appear in the "Reduce unused JavaScript" list. Record the scores in the PR description.

- [ ] **Step 3: Reduced-motion sweep**

DevTools → Rendering → `prefers-reduced-motion: reduce`, then reload and scroll the whole page.
Expected: aurora static, stats show final values, timeline rail fully filled, CTA not magnetic, no orb. Fades still run, because `MotionConfig reducedMotion="user"` keeps opacity.

- [ ] **Step 4: Keyboard sweep**

Tab from the top of the page to the footer.
Expected: every link and button shows a visible focus ring, no focus is hidden under the fixed header, and the spotlight border appears on a focused project card.

- [ ] **Step 5: Responsive sweep**

Check widths 375, 768, 1024 and 1440 px.
Expected: no horizontal scroll; bento grid stacks below 768px; hero stats wrap cleanly.

- [ ] **Step 6: Finish the branch**

Use superpowers:finishing-a-development-branch to decide merge or PR.
