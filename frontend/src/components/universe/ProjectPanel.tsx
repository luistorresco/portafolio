import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { UniverseProject, UniverseTechnology } from '../../lib/universe/TechnologyData.js';
import TechIcon from './TechIcon.js';
import ProjectCard from './ProjectCard.js';

const DICT = {
  es: {
    close: 'Cerrar panel de proyectos',
    projectsWith: 'Proyectos con {name}',
    previousProject: 'Proyecto anterior',
    nextProject: 'Proyecto siguiente',
    noProjects: 'Todavía no hay proyectos públicos con {name}.',
    emptyState: 'Estado vacío',
    closePanel: 'Cerrar panel'
  },
  en: {
    close: 'Close projects panel',
    projectsWith: 'Projects with {name}',
    previousProject: 'Previous project',
    nextProject: 'Next project',
    noProjects: 'No public projects yet with {name}.',
    emptyState: 'Empty state',
    closePanel: 'Close panel'
  },
};

interface ProjectPanelProps {
  technology: UniverseTechnology;
  projects: UniverseProject[];
  onClose: () => void;
  reducedMotion: boolean;
}

export default function ProjectPanel({
  technology,
  projects,
  onClose,
  reducedMotion,
}: ProjectPanelProps) {
  const [lang, setLang] = useState<'es' | 'en'>(() => (typeof window !== 'undefined' && localStorage.getItem('lang') === 'en') ? 'en' : 'es');
  useEffect(() => {
    const handler = (e: any) => setLang(e.detail === 'en' ? 'en' : 'es');
    window.addEventListener('langchange', handler);
    return () => window.removeEventListener('langchange', handler);
  }, []);
  const t = DICT[lang];

  const panelRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panel,
        { opacity: 0, y: reducedMotion ? 0 : 28 },
        { opacity: 1, y: 0, duration: reducedMotion ? 0.01 : 0.55, ease: 'power3.out' }
      );
      gsap.fromTo(
        panel.querySelectorAll('[data-panel-reveal]'),
        { opacity: 0, y: reducedMotion ? 0 : 16 },
        {
          opacity: 1,
          y: 0,
          duration: reducedMotion ? 0.01 : 0.45,
          stagger: reducedMotion ? 0 : 0.06,
          delay: reducedMotion ? 0 : 0.12,
          ease: 'power2.out',
        }
      );
    }, panel);

    closeRef.current?.focus();

    return () => {
      ctx.revert();
    };
  }, [technology.id, reducedMotion]);

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.firstElementChild as HTMLElement | null;
    const amount = card ? card.offsetWidth + 16 : 300;
    track.scrollBy({ left: amount * direction, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const accent = technology.color || '#22D3EE';

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center md:items-stretch md:justify-end">
      <button
        type="button"
        aria-label={t.close}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-background/70 backdrop-blur-[3px]"
      />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="universe-panel-title"
        className="relative flex max-h-[86vh] w-full flex-col overflow-hidden rounded-t-2xl border border-border bg-surface/95 shadow-[0_-20px_60px_-20px_rgba(56,189,248,0.25)] backdrop-blur-xl md:max-h-none md:h-full md:w-[460px] md:rounded-none md:border-y-0 md:border-r-0"
      >
        <div
          className="h-[2px] w-full shrink-0"
          style={{ background: `linear-gradient(90deg, ${accent}, rgba(167,139,250,0.9))` }}
        />

        <div className="flex items-start gap-4 border-b border-border p-5">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border"
            style={{ background: `radial-gradient(circle at 30% 25%, ${accent}33, rgba(0,0,0,0.6))` }}
          >
            <TechIcon icon={technology.icon} color={accent} size={32} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-secondary/80">
              {technology.category}
            </p>
            <h3
              id="universe-panel-title"
              className="truncate text-xl font-extrabold tracking-tight text-text-primary"
            >
              {technology.name}
            </h3>
            <p className="mt-1 font-mono text-[11px] text-text-secondary/45">
              {projects.length} {projects.length === 1 ? 'proyecto' : 'proyectos'}
            </p>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.closePanel}
            className="rounded-lg border border-border p-2 text-text-secondary/60 transition-colors hover:border-border/25 hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-focus"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <p data-panel-reveal className="text-sm leading-relaxed text-text-secondary/60">
            {technology.description}
          </p>

          {projects.length > 0 ? (
            <div data-panel-reveal className="mt-5">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary/40">
                  {t.projectsWith.replace('{name}', technology.name)}
                </h4>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollByCard(-1)}
                    aria-label={t.previousProject}
                    className="rounded-md border border-border p-1.5 text-text-secondary/60 transition-colors hover:border-secondary/50 hover:text-secondary focus:outline-none focus:ring-1 focus:ring-focus"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollByCard(1)}
                    aria-label={t.nextProject}
                    className="rounded-md border border-border p-1.5 text-text-secondary/60 transition-colors hover:border-secondary/50 hover:text-secondary focus:outline-none focus:ring-1 focus:ring-focus"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              </div>

              <div
                ref={trackRef}
                className="universe-carousel flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
              >
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="w-[86%] shrink-0 snap-start sm:w-[300px]"
                  >
                    <ProjectCard
                      project={project}
                      technologyName={technology.name}
                      accentColor={accent}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              data-panel-reveal
              className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center"
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-text-secondary/25" aria-hidden="true">
                <path d="M3 7h18M3 12h18M3 17h10" strokeLinecap="round" />
              </svg>
              <p className="text-sm text-text-secondary/55">
                {t.noProjects.replace('{name}', technology.name)}
              </p>
              <p className="font-mono text-[11px] uppercase tracking-widest text-text-secondary/25">
                {t.emptyState}
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}