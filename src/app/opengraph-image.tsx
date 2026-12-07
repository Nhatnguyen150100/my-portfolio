import { SITE } from '@/lib/site';
import { ImageResponse } from 'next/og';

export const alt = `${SITE.name} — ${SITE.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const STACK = ['React', 'Next.js', 'TypeScript', 'NestJS', 'Spring Boot', 'AI'];

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '80px 96px',
        background:
          'radial-gradient(circle at 85% 15%, rgba(174,12,167,0.45), transparent 55%), radial-gradient(circle at 10% 90%, rgba(93,255,255,0.18), transparent 50%), #0c0a1a',
        color: '#fafafa',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          fontSize: 28,
          letterSpacing: 6,
          color: '#b8b3c9',
          textTransform: 'uppercase',
        }}
      >
        Portfolio
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: 96,
          fontWeight: 700,
          marginTop: 16,
        }}
      >
        {SITE.name}
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: 52,
          fontWeight: 600,
          marginTop: 8,
          backgroundImage: 'linear-gradient(106deg, #5dffff 5%, #ae0ca7 88%)',
          backgroundClip: 'text',
          color: 'transparent',
        }}
      >
        {SITE.role}
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 56 }}>
        {STACK.map((tech) => (
          <div
            key={tech}
            style={{
              display: 'flex',
              padding: '10px 22px',
              borderRadius: 999,
              border: '1px solid #2c2350',
              background: 'rgba(34,26,64,0.7)',
              fontSize: 26,
              color: '#b8b3c9',
            }}
          >
            {tech}
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
