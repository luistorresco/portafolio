import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchUniverse,
  projectsForTechnology,
  technologyById,
  type UniverseData,
} from '../lib/universe/TechnologyData.js';
import type { TechnologyScene } from '../lib/universe/TechnologyScene.js';
import UniverseControls from '../components/universe/UniverseControls.js';
import ProjectPanel from '../components/universe/ProjectPanel.js';

type Status = 'loading' | 'ready' | 'error';

const DICT = {
  es: {
    loading: 'Cargando universo',
    error: 'No se pudo cargar el universo tecnológico.',
    checkServer: 'Comprueba que el servidor esté disponible'
  },
  en: {
    loading: 'Loading universe',
    error: 'Could not load technology universe.',
    checkServer: 'Check that the server is available'
  },
};

function useSystemReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);

    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

function useLowPowerDevice(): { lowPower: boolean; detected: boolean } {
  const [state, setState] = useState({ lowPower: false, detected: false });

  useEffect(() => {
    const cores = navigator.hardwareConcurrency ?? 8;
    const mobile = window.matchMedia('(max-width: 768px)').matches;
    setState({ lowPower: mobile || cores <= 4, detected: true });
  }, []);

  return state;
}

export default function TechnologyUniverseCanvas() {
  const [lang, setLang] = useState<'es' | 'en'>(() => (typeof window !== 'undefined' && localStorage.getItem('lang') === 'en') ? 'en' : 'es');
  useEffect(() => {
    const handler = (e: any) => setLang(e.detail === 'en' ? 'en' : 'es');
    window.addEventListener('langchange', handler);
    return () => window.removeEventListener('langchange', handler);
  }, []);
  const t = DICT[lang];

  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<TechnologyScene | null>(null);

  const [data, setData] = useState<UniverseData | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);

  const systemReducedMotion = useSystemReducedMotion();
  const { lowPower, detected: lowPowerDetected } = useLowPowerDevice();

  const reducedMotion = motionOverride ?? systemReducedMotion;

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    const controller = new AbortController();

    fetchUniverse(controller.signal, lang)
      .then((result) => {
        setData(result);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setStatus('error');
      });

    return () => controller.abort();
  }, [lang]);

  useEffect(() => {
    const container = containerRef.current;
    if (!data || !container || !lowPowerDetected) return;

    let disposed = false;
    let scene: TechnologyScene | null = null;

    const onVisibilityChange = () => scene?.setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Three.js is a heavy dependency: load it only once the universe is mounted.
    import('../lib/universe/TechnologyScene.js')
      .then(({ TechnologyScene: Scene }) => {
        if (disposed || !containerRef.current) return;

        scene = new Scene(
          containerRef.current,
          data,
          {
            onHover: (id) => setHoveredId(id),
            onSelect: (id) => {
              if (id) setSelectedId(id);
            },
          },
          {
            reducedMotion: reducedMotionRef.current,
            lowPower,
          }
        );

        sceneRef.current = scene;

        if (new URLSearchParams(window.location.search).has('debug')) {
          (window as unknown as { __universe?: TechnologyScene }).__universe = scene;
        }
      })
      .catch(() => setStatus('error'));

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      scene?.dispose();
      sceneRef.current = null;
      delete (window as unknown as { __universe?: TechnologyScene }).__universe;
    };
  }, [data, lowPower, lowPowerDetected]);

  useEffect(() => {
    sceneRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  const handleClose = useCallback(() => {
    sceneRef.current?.reset();
    setSelectedId(null);
  }, []);

  useEffect(() => {
    if (!selectedId) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedId, handleClose]);

  const selectedTech = useMemo(
    () => (data && selectedId ? technologyById(data, selectedId) ?? null : null),
    [data, selectedId]
  );

  const selectedProjects = useMemo(
    () => (data && selectedId ? projectsForTechnology(data, selectedId) : []),
    [data, selectedId]
  );

  const hoveredTech = useMemo(
    () => (data && hoveredId ? technologyById(data, hoveredId) ?? null : null),
    [data, hoveredId]
  );

  return (
    <>
      <div ref={containerRef} className="absolute inset-0 z-0" />

      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 45%, transparent 40%, rgba(5,5,5,0.75) 100%)',
        }}
        aria-hidden="true"
      />

      {status === 'loading' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-300" />
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-textMain/40">
            {t.loading}
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 px-6 text-center">
          <p className="text-sm text-textMain/70">{t.error}</p>
          <p className="font-mono text-[10px] uppercase tracking-widest text-textMain/30">
            {t.checkServer}
          </p>
        </div>
      )}

      {status === 'ready' && (
        <UniverseControls
          hoveredTech={hoveredTech}
          selectedTech={selectedTech}
          onReset={handleClose}
          reducedMotion={reducedMotion}
          onToggleMotion={() => setMotionOverride(!reducedMotion)}
        />
      )}

      {selectedTech && (
        <ProjectPanel
          technology={selectedTech}
          projects={selectedProjects}
          onClose={handleClose}
          reducedMotion={reducedMotion}
        />
      )}
    </>
  );
}