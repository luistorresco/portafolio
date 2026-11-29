import { useEffect, useState } from 'react';
import type { UniverseTechnology } from '../../lib/universe/TechnologyData.js';
import TechIcon from './TechIcon.js';

const DICT = {
  es: {
    motionActive: 'Movimiento activo',
    motionReduced: 'Movimiento reducido',
    resetView: 'Reiniciar vista',
    explore: 'Explora los planetas tecnológicos',
    dragSelect: 'Arrastra para mirar · selecciona una tecnología',
    clickToExplore: 'Clic para explorar',
    inFocus: 'En foco'
  },
  en: {
    motionActive: 'Active motion',
    motionReduced: 'Reduced motion',
    resetView: 'Reset view',
    explore: 'Explore technology planets',
    dragSelect: 'Drag to look · select a technology',
    clickToExplore: 'Click to explore',
    inFocus: 'In focus'
  },
};

interface UniverseControlsProps {
  hoveredTech: UniverseTechnology | null;
  selectedTech: UniverseTechnology | null;
  onReset: () => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
}

export default function UniverseControls({
  hoveredTech,
  selectedTech,
  onReset,
  reducedMotion,
  onToggleMotion,
}: UniverseControlsProps) {
  const [lang, setLang] = useState<'es' | 'en'>(() => (typeof window !== 'undefined' && localStorage.getItem('lang') === 'en') ? 'en' : 'es');
  useEffect(() => {
    const handler = (e: any) => setLang(e.detail === 'en' ? 'en' : 'es');
    window.addEventListener('langchange', handler);
    return () => window.removeEventListener('langchange', handler);
  }, []);
  const t = DICT[lang];

  const activeTech = selectedTech ?? hoveredTech;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div className="absolute right-4 top-24 flex flex-col items-end gap-2 md:right-8 md:top-28">
        <button
          type="button"
          onClick={onToggleMotion}
          className="pointer-events-auto rounded-lg border border-border bg-background/40 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-text-secondary/50 backdrop-blur-md transition-colors hover:border-secondary/40 hover:text-secondary focus:outline-none focus:ring-1 focus:ring-focus"
          aria-pressed={reducedMotion}
        >
          {reducedMotion ? t.motionReduced : t.motionActive}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="pointer-events-auto rounded-lg border border-border bg-background/40 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-text-secondary/50 backdrop-blur-md transition-colors hover:border-secondary/40 hover:text-secondary focus:outline-none focus:ring-1 focus:ring-focus"
        >
          {t.resetView}
        </button>
      </div>

      <div className="absolute bottom-6 left-4 right-4 flex flex-col items-start gap-3 md:bottom-8 md:left-8 md:right-8 md:flex-row md:items-end md:justify-between">
        <div className="flex min-h-[46px] items-center gap-3">
          {activeTech ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background/50 px-3 py-2 backdrop-blur-md">
              <span className="flex h-8 w-8 items-center justify-center">
                <TechIcon icon={activeTech.icon} color={activeTech.color} size={22} />
              </span>
              <span className="flex flex-col">
                <span className="text-xs font-semibold text-text-primary">{activeTech.name}</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-secondary/70">
                  {selectedTech ? t.inFocus : t.clickToExplore}
                </span>
              </span>
            </div>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-secondary/25">
              {t.explore}
            </span>
          )}
        </div>

        <p className="hidden max-w-xs text-right font-mono text-[10px] uppercase leading-relaxed tracking-widest text-text-secondary/25 md:block">
          {t.dragSelect}
        </p>
      </div>
    </div>
  );
}