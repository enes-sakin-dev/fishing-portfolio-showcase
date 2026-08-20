import type { ReactNode } from 'react'

interface ZoneContent {
  title: string
  body: ReactNode
}

const tag = (label: string) => (
  <span style={{
    display: 'inline-block',
    background: 'rgba(101,60,20,0.12)',
    border: '1px solid rgba(101,60,20,0.25)',
    borderRadius: 4,
    padding: '1px 8px',
    marginRight: 6,
    marginBottom: 6,
    fontSize: 15,
  }}>{label}</span>
)

const section = (title: string, children: ReactNode) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1, opacity: 0.5, marginBottom: 4, textTransform: 'uppercase' }}>{title}</div>
    {children}
  </div>
)

export const portfolioContent: Record<string, ZoneContent> = {
  about: {
    title: 'About Me',
    body: (
      <div>
        <p style={{ margin: '0 0 12px', fontSize: 20 }}>
          Hi, I'm <strong>Enes Faruk Sakin</strong> — a full-stack developer
          who loves building things for the web.
        </p>
        <p style={{ margin: '0 0 12px' }}>
          I enjoy crafting interactive experiences, clean APIs, and
          creative UIs. When I'm not coding I'm probably near the water.
        </p>
        <p style={{ margin: 0, opacity: 0.7 }}>
          Based in Turkey · Open to remote work
        </p>
      </div>
    ),
  },

  projects: {
    title: 'Projects',
    body: (
      <div>
        {[
          {
            name: 'Fishing Portfolio',
            desc: 'This interactive portfolio — built with React, PixiJS & Zustand. Audio-reactive water simulation, parallax pixel art.',
            link: 'enesfaruksakin.com',
          },
          {
            name: 'Finder',
            desc: 'A fast search & discovery tool hosted at finder.enesfaruksakin.com.',
            link: 'finder.enesfaruksakin.com',
          },
          {
            name: 'Deploy Server',
            desc: 'Personal Hetzner VPS with Docker-per-project, host nginx reverse proxy, and Certbot SSL automation.',
            link: null,
          },
        ].map((p) => (
          <div key={p.name} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 19, fontWeight: 700 }}>{p.name}</div>
            <div style={{ fontSize: 16, opacity: 0.8, lineHeight: 1.5 }}>{p.desc}</div>
            {p.link && (
              <div style={{ fontSize: 14, opacity: 0.55, marginTop: 2 }}>{p.link}</div>
            )}
          </div>
        ))}
      </div>
    ),
  },

  skills: {
    title: 'Skills',
    body: (
      <div>
        {section('Frontend', <div>{['React', 'TypeScript', 'Vite', 'PixiJS', 'CSS / Tailwind'].map(tag)}</div>)}
        {section('Backend', <div>{['Node.js', 'REST APIs', 'PostgreSQL'].map(tag)}</div>)}
        {section('DevOps', <div>{['Docker', 'nginx', 'Linux', 'Certbot / SSL', 'Cloudflare'].map(tag)}</div>)}
        {section('Tools', <div>{['Git', 'VS Code', 'Figma'].map(tag)}</div>)}
      </div>
    ),
  },

  contact: {
    title: 'Contact',
    body: (
      <div>
        <p style={{ margin: '0 0 20px', fontSize: 18 }}>
          Always happy to chat about projects, ideas, or opportunities.
        </p>
        {[
          { label: 'Email', value: 'enes.sakin.dev@gmail.com', href: 'mailto:enes.sakin.dev@gmail.com' },
          { label: 'GitHub', value: 'github.com/enes-sakin-dev', href: 'https://github.com/enes-sakin-dev' },
          { label: 'Website', value: 'enesfaruksakin.com', href: 'https://enesfaruksakin.com' },
        ].map((item) => (
          <div key={item.label} style={{ marginBottom: 12 }}>
            <span style={{ opacity: 0.5, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, display: 'block' }}>
              {item.label}
            </span>
            <a
              href={item.href}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#3d1f00', fontSize: 18, textDecoration: 'none', borderBottom: '1px solid rgba(101,60,20,0.35)' }}
            >
              {item.value}
            </a>
          </div>
        ))}
      </div>
    ),
  },
}
