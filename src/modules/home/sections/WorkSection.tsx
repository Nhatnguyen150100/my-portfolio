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
