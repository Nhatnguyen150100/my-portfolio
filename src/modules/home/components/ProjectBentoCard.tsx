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
          className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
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
