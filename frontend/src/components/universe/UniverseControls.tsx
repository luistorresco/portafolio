import type { UniverseTechnology } from '../../lib/universe/TechnologyData.js';
import TechIcon from './TechIcon.js';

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
  const activeTech = selectedTech ?? hoveredTech;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div className="absolute right-4 top-24 flex flex-col items-end gap-2 md:right-8 md:top-28">
        <button
          type="button"
          onClick={onToggleMotion}
          className="pointer-events-auto rounded-lg border border-white/10 bg-black/40 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-textMain/50 backdrop-blur-md transition-colors hover:border-cyan-400/40 hover:text-cyan-300 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          aria-pressed={reducedMotion}
        >
          {reducedMotion ? 'Movimiento reducido' : 'Movimiento activo'}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="pointer-events-auto rounded-lg border border-white/10 bg-black/40 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-textMain/50 backdrop-blur-md transition-colors hover:border-cyan-400/40 hover:text-cyan-300 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        >
          Reiniciar vista
        </button>
      </div>

      <div className="absolute bottom-6 left-4 right-4 flex flex-col items-start gap-3 md:bottom-8 md:left-8 md:right-8 md:flex-row md:items-end md:justify-between">
        <div className="flex min-h-[46px] items-center gap-3">
          {activeTech ? (
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/50 px-3 py-2 backdrop-blur-md">
              <span className="flex h-8 w-8 items-center justify-center">
                <TechIcon icon={activeTech.icon} color={activeTech.color} size={22} />
              </span>
              <span className="flex flex-col">
                <span className="text-xs font-semibold text-textMain">{activeTech.name}</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300/70">
                  {selectedTech ? 'En foco' : 'Clic para explorar'}
                </span>
              </span>
            </div>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-textMain/25">
              Explora los planetas tecnológicos
            </span>
          )}
        </div>

        <p className="hidden max-w-xs text-right font-mono text-[10px] uppercase leading-relaxed tracking-widest text-textMain/25 md:block">
          Arrastra para mirar · selecciona una tecnología
        </p>
      </div>
    </div>
  );
}