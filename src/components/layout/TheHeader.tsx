'use client';

import { Container } from '@/components/layout/Container';
import { cn } from '@/lib/utils';
import { NAV_LINKS } from '@/modules/home/data/portfolio';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Tracks which section is currently in the middle band of the viewport. */
function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? '');

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // A thin band ~40% down the viewport: whichever section crosses it wins.
      { rootMargin: '-40% 0px -55% 0px' },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

const SECTION_IDS = NAV_LINKS.map((link) => link.href.slice(1));

export function TheHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu on Escape or when navigating to a section.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', close);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', close);
    };
  }, [open]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
        scrolled || open
          ? 'border-b border-border bg-background/80 backdrop-blur-md'
          : 'bg-transparent',
      )}
    >
      <Container
        className={cn(
          'flex h-16 items-center justify-between transition-[margin] duration-300',
          scrolled || open ? 'mt-0' : 'mt-4 md:mt-8',
        )}
      >
        <a
          href="#home"
          className="flex items-center gap-2.5 font-display text-[20px] font-bold text-foreground"
          aria-label="Nhat Nguyen — back to top"
        >
          <img
            src="/icon.svg"
            alt=""
            width={32}
            height={32}
            className="size-8"
          />
          <span>
            Nhat<span className="text-gradient">.</span>
          </span>
        </a>

        <nav
          aria-label="Main"
          className="hidden items-center gap-8 md:flex lg:gap-10"
        >
          {NAV_LINKS.map((link) => {
            const isActive = active === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'relative py-1 text-[14px] font-medium tracking-[0.15em] transition-colors hover:text-foreground',
                  isActive ? 'text-foreground' : 'text-muted',
                )}
              >
                {link.label}
                <span
                  aria-hidden
                  className={cn(
                    'absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-gradient-accent transition-transform duration-300',
                    isActive ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </a>
            );
          })}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface md:hidden"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </Container>

      {/* Mobile dropdown panel */}
      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="animate-in fade-in slide-in-from-top-2 border-t border-divider bg-background/95 backdrop-blur-md duration-200 md:hidden"
        >
          <Container>
            <ul className="flex flex-col py-2">
              {NAV_LINKS.map((link) => {
                const isActive = active === link.href.slice(1);
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      aria-current={isActive ? 'true' : undefined}
                      className={cn(
                        'block py-3 text-[15px] font-medium tracking-[0.15em] transition-colors hover:text-foreground',
                        isActive ? 'text-foreground' : 'text-muted',
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </Container>
        </nav>
      ) : null}
    </header>
  );
}
