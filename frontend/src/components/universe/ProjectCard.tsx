import { useEffect, useState } from 'react';
import type { UniverseProject } from '../../lib/universe/TechnologyData.js';

const DICT = {
  es: {
    github: 'GitHub',
    demo: 'Demo',
    ariaGithub: 'Código de {title} en GitHub',
    ariaDemo: 'Demo online de {title}'
  },
  en: {
    github: 'GitHub',
    demo: 'Demo',
    ariaGithub: '{title} code on GitHub',
    ariaDemo: 'Online demo of {title}'
  },
};

interface ProjectCardProps {
  project: UniverseProject;
  technologyName: string;
  accentColor: string;
}

export default function ProjectCard({ project, technologyName, accentColor }: ProjectCardProps) {
  const [lang, setLang] = useState<'es' | 'en'>(() => (typeof window !== 'undefined' && localStorage.getItem('lang') === 'en') ? 'en' : 'es');
  useEffect(() => {
    const handler = (e: any) => setLang(e.detail === 'en' ? 'en' : 'es');
    window.addEventListener('langchange', handler);
    return () => window.removeEventListener('langchange', handler);
  }, []);
  const t = DICT[lang];

  return (
    <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-border bg-background/30 backdrop-blur-md transition-colors duration-300 hover:border-border/20">
      <div
        className="relative flex h-32 items-center justify-center overflow-hidden border-b border-border/5"
        style={{
          background: `radial-gradient(circle at 30% 20%, ${accentColor}33 0%, rgba(5,5,10,0.9) 70%)`,
        }}
      >
        {project.image ? (
          <img
            src={project.image}
            alt={`Captura de ${project.title}`}
            loading="lazy"
            className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <>
            <span
              className="font-mono text-4xl font-extrabold tracking-tight opacity-25"
              style={{ color: accentColor }}
              aria-hidden="true"
            >
              {technologyName.slice(0, 3).toUpperCase()}
            </span>
            <span className="absolute bottom-2 right-3 font-mono text-[10px] uppercase tracking-widest text-text-secondary/40">
              {project.date}
            </span>
          </>
        )}
        <span className="absolute left-3 top-3 rounded-full border border-border/15 bg-background/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-success">
          {project.status}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1.5">
          <h4 className="line-clamp-1 text-sm font-bold text-text-primary">{project.title}</h4>
          <p className="line-clamp-3 text-xs leading-relaxed text-text-secondary/55">{project.description}</p>
        </div>

        <div className="mt-auto space-y-3">
          <ul className="flex flex-wrap gap-1" aria-label="Tecnologías complementarias">
            {project.stack.slice(0, 4).map((tech) => (
              <li
                key={tech}
                className="rounded border border-border bg-background/40 px-1.5 py-0.5 font-mono text-[10px] text-text-secondary/60"
              >
                {tech}
              </li>
            ))}
            {project.stack.length > 4 && (
              <li className="rounded border border-border bg-background/40 px-1.5 py-0.5 font-mono text-[10px] text-secondary">
                +{project.stack.length - 4}
              </li>
            )}
          </ul>

          <div className="flex items-center gap-2 border-t border-border/5 pt-2.5">
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-[11px] font-semibold text-text-secondary/70 transition-colors hover:border-secondary/50 hover:text-secondary focus:outline-none focus:ring-1 focus:ring-focus"
              aria-label={t.ariaGithub.replace('{title}', project.title)}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
              </svg>
              {t.github}
            </a>

            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-secondary/15 px-2.5 py-1.5 text-[11px] font-semibold text-secondary transition-colors hover:bg-secondary/25 focus:outline-none focus:ring-1 focus:ring-focus"
                aria-label={t.ariaDemo.replace('{title}', project.title)}
              >
                {t.demo}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}