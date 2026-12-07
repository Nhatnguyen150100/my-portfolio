import { Button } from '@/components/ui/button';
import { CountUp } from '@/components/ui/count-up';
import { FadeIn } from '@/components/ui/fade-in';
import { Magnetic } from '@/components/ui/magnetic';
import { Typewriter } from '@/components/ui/typewriter';
import { PROFILE, RESUME_URL } from '@/modules/home/data/portfolio';
import { Download } from 'lucide-react';
import Image from 'next/image';

export function HeroSection() {
  return (
    <section id="home" className="px-3 pt-3 sm:px-4 sm:pt-4 md:px-6 md:pt-6">
      <div className="hero-panel relative flex min-h-[calc(100dvh-1.5rem)] flex-col justify-center overflow-hidden rounded-[28px] px-6 pt-28 pb-16 sm:px-10 md:rounded-[40px] md:px-16 md:pt-24">
        <div aria-hidden className="aurora" />

        <div className="relative mx-auto grid w-full max-w-350 items-center gap-10 md:grid-cols-[1.4fr_1fr] md:gap-12">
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

          {/* Avatar: circular photo with a thin accent-gradient ring. */}
          <FadeIn
            delay={0.15}
            y={0}
            className="order-first flex justify-center md:order-none md:justify-end"
          >
            <div className="bg-gradient-accent aspect-square w-full max-w-50 rounded-full p-0.75 shadow-[0_24px_60px_-20px_rgba(174,12,167,0.45)] sm:max-w-60 md:max-w-85 lg:max-w-100">
              <div className="relative size-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_35%,var(--surface-strong),var(--background-elevated))]">
                <Image
                  src={PROFILE.avatar}
                  alt="Portrait of Nhat Nguyen"
                  fill
                  priority
                  sizes="(max-width: 640px) 200px, (max-width: 1024px) 340px, 400px"
                  className="object-cover"
                />
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
