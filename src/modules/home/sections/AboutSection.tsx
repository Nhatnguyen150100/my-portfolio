import { Container } from '@/components/layout/Container';
import { FadeIn } from '@/components/ui/fade-in';
import { SectionHeading } from '@/components/ui/section-heading';
import { ABOUT_PARAGRAPHS, SKILL_GROUPS } from '@/modules/home/data/portfolio';

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative flex min-h-dvh flex-col justify-center bg-background-elevated py-24"
    >
      <hr className="divider-gradient absolute inset-x-0 top-0" />
      <Container>
        <FadeIn>
          <SectionHeading eyebrow="01 — About" title="About Me" />
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-4 text-[15px] leading-7 text-muted sm:text-center sm:text-[17px] sm:leading-7.5">
            {ABOUT_PARAGRAPHS.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <h3 className="mt-16 text-center font-display text-[26px] font-semibold text-foreground">
            Skills & <span className="text-gradient">Technologies</span>
          </h3>
        </FadeIn>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SKILL_GROUPS.map(({ label, icon: Icon, skills }, index) => (
            <li key={label}>
              <FadeIn delay={0.05 * index} className="h-full">
                <div className="h-full rounded-2xl border border-border/70 bg-surface/50 p-5 transition-colors duration-300 hover:border-accent/50">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-accent">
                      <Icon className="size-4 text-white" aria-hidden />
                    </span>
                    <h4 className="font-display text-[18px] font-semibold text-foreground">
                      {label}
                    </h4>
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-full border border-border bg-surface-strong/50 px-3 py-1 font-mono text-[12.5px] text-muted"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </FadeIn>
            </li>
          ))}
        </ul>
      </Container>
      <hr className="divider-gradient absolute inset-x-0 bottom-0" />
    </section>
  );
}
