import { Button } from '@/components/ui/button';
import { CountUp } from '@/components/ui/count-up';
import { FadeIn } from '@/components/ui/fade-in';
import { Magnetic } from '@/components/ui/magnetic';
import { Typewriter } from '@/components/ui/typewriter';
import { HeroOrbLazy } from '@/modules/home/components/HeroOrbLazy';
import { PROFILE, RESUME_URL } from '@/modules/home/data/portfolio';
import { Download } from 'lucide-react';
import Image from 'next/image';

export function HeroSection() {
  return (
    <section id="home" className="px-3 pt-3 sm:px-4 sm:pt-4 md:px-6 md:pt-6">
      <div className="hero-panel relative flex min-h-[calc(100dvh-1.5rem)] flex-col justify-center overflow-hidden rounded-[28px] px-6 pt-28 pb-16 sm:px-10 md:rounded-[40px] md:px-16 md:pt-24">
        <div aria-hidden className="aurora" />

        <div
          aria-hidden
          className="hero-grid pointer-events-none absolute inset-y-0 right-0 z-0 w-full md:w-[62%]"
        />

        <div className="relative mx-auto grid w-full max-w-350 items-center gap-12 md:grid-cols-[1.15fr_1fr]">
          <div className="max-w-auto">
            <Typewriter
              segments={[
                {
                  text: PROFILE.firstName,
                  as: 'h1',
                  className:
                    'font-display text-[56px] font-bold leading-[1.05] text-foreground md:text-[80px] lg:text-[90px]',
                  speed: 55,
                  startGap: 300,
                },
                {
                  text: PROFILE.role,
                  className:
                    'text-gradient font-display text-[34px] font-semibold md:text-[50px]',
                  wrapperClassName: 'mt-1',
                  speed: 60,
                  startGap: 250,
                },
              ]}
            />
            {/* Bio fades in instead of typing so it's readable immediately. */}
            <FadeIn delay={0.4}>
              <p className="mt-6 max-w-2xl text-[17px] leading-7.5 text-foreground/80 md:text-[18px]">
                {PROFILE.bio}
              </p>
            </FadeIn>

            <FadeIn delay={0.55}>
              <div className="mt-9 flex flex-wrap gap-4">
                <Magnetic>
                  <Button asChild>
                    <a href="#contact">Contact me</a>
                  </Button>
                </Magnetic>
                {RESUME_URL ? (
                  <Button asChild variant="outline">
                    <a href={RESUME_URL} download>
                      <Download className="mr-2 size-5" aria-hidden />
                      Download CV
                    </a>
                  </Button>
                ) : (
                  <Button asChild variant="outline">
                    <a href="#work">View projects</a>
                  </Button>
                )}
              </div>
            </FadeIn>

            <FadeIn delay={0.7}>
              <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
                {PROFILE.stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col-reverse">
                    <dt className="text-[13px] text-hint">{stat.label}</dt>
                    <dd className="text-gradient font-display text-[30px] font-bold leading-tight">
                      {stat.countUp ? (
                        <CountUp value={stat.value} delay={0.8} />
                      ) : (
                        stat.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </FadeIn>
          </div>

          <FadeIn delay={0.15} y={0} className="relative isolate">
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-[90px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(157,92,255,0.5) 0%, rgba(93,255,255,0.16) 48%, transparent 70%)',
              }}
            />
            <HeroOrbLazy className="pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[95%] -translate-x-1/2 -translate-y-1/2" />
            <div className="relative mx-auto aspect-4/3 w-full max-w-170">
              <Image
                src={PROFILE.portrait}
                alt="Portrait of Nhat Nguyen"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 680px"
                className="object-contain object-bottom drop-shadow-[0_20px_60px_rgba(0,0,0,0.4)]"
              />
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
