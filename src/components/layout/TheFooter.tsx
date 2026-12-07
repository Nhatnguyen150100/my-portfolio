import { Container } from '@/components/layout/Container';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/modules/home/data/portfolio';
import { ArrowUp, Mail } from 'lucide-react';

export function TheFooter() {
  return (
    <footer className="border-t border-divider py-8">
      <Container className="flex flex-col items-center justify-between gap-6 text-sm text-hint sm:flex-row">
        <p>
          © {new Date().getFullYear()} Nhat Nguyen. Built with Next.js &
          Tailwind CSS.
        </p>

        <div className="flex items-center gap-5">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            aria-label="Email"
            className="text-muted transition-colors hover:text-accent-cyan"
          >
            <Mail className="size-5" />
          </a>
          {SOCIAL_LINKS.map(({ icon: Icon, label, href }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted transition-colors hover:text-accent-cyan"
            >
              <Icon className="size-5" />
            </a>
          ))}
          <span aria-hidden className="h-5 w-px bg-border" />
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-foreground"
          >
            Back to top
            <ArrowUp className="size-4" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
