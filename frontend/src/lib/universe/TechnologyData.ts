import {
  siChatwoot,
  siDart,
  siDocker,
  siFastapi,
  siFlutter,
  siGit,
  siGitea,
  siGithub,
  siGnubash,
  siGooglecloud,
  siGrafana,
  siJavascript,
  siJenkins,
  siJsonwebtokens,
  siKotlin,
  siKubernetes,
  siLinux,
  siMqtt,
  siMysql,
  siN8n,
  siNginxproxymanager,
  siNodedotjs,
  siNumpy,
  siOdoo,
  siOpenjdk,
  siPandas,
  siPhp,
  siPortainer,
  siPostgresql,
  siPrometheus,
  siProxmox,
  siPython,
  siReact,
  siRedis,
  siSpringboot,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siWordpress,
} from 'simple-icons';
import { CUSTOM_ICONS, FALLBACK_ICON, type CustomIcon } from './customIcons.js';

export interface UniverseTechnology {
  id: string;
  name: string;
  category: string;
  description: string;
  color: string;
  icon: string;
  featured?: boolean;
}

export interface UniverseProject {
  id: string;
  title: string;
  description: string;
  stack: string[];
  technologies: string[];
  github: string;
  demo: string | null;
  status: string;
  date: string;
  details: string;
  image?: string | null;
}

export interface UniverseData {
  technologies: UniverseTechnology[];
  projects: UniverseProject[];
  relations: Record<string, string[]>;
}

interface SimpleIconLike {
  title: string;
  slug: string;
  hex: string;
  path: string;
}

const SIMPLE_ICONS: Record<string, SimpleIconLike> = {
  siChatwoot: siChatwoot as unknown as SimpleIconLike,
  siDart: siDart as unknown as SimpleIconLike,
  siDocker: siDocker as unknown as SimpleIconLike,
  siFastapi: siFastapi as unknown as SimpleIconLike,
  siFlutter: siFlutter as unknown as SimpleIconLike,
  siGit: siGit as unknown as SimpleIconLike,
  siGitea: siGitea as unknown as SimpleIconLike,
  siGithub: siGithub as unknown as SimpleIconLike,
  siGnubash: siGnubash as unknown as SimpleIconLike,
  siGooglecloud: siGooglecloud as unknown as SimpleIconLike,
  siGrafana: siGrafana as unknown as SimpleIconLike,
  siJavascript: siJavascript as unknown as SimpleIconLike,
  siJenkins: siJenkins as unknown as SimpleIconLike,
  siJsonwebtokens: siJsonwebtokens as unknown as SimpleIconLike,
  siKotlin: siKotlin as unknown as SimpleIconLike,
  siKubernetes: siKubernetes as unknown as SimpleIconLike,
  siLinux: siLinux as unknown as SimpleIconLike,
  siMqtt: siMqtt as unknown as SimpleIconLike,
  siMysql: siMysql as unknown as SimpleIconLike,
  siN8n: siN8n as unknown as SimpleIconLike,
  siNginxproxymanager: siNginxproxymanager as unknown as SimpleIconLike,
  siNodedotjs: siNodedotjs as unknown as SimpleIconLike,
  siNumpy: siNumpy as unknown as SimpleIconLike,
  siOdoo: siOdoo as unknown as SimpleIconLike,
  siOpenjdk: siOpenjdk as unknown as SimpleIconLike,
  siPandas: siPandas as unknown as SimpleIconLike,
  siPhp: siPhp as unknown as SimpleIconLike,
  siPortainer: siPortainer as unknown as SimpleIconLike,
  siPostgresql: siPostgresql as unknown as SimpleIconLike,
  siPrometheus: siPrometheus as unknown as SimpleIconLike,
  siProxmox: siProxmox as unknown as SimpleIconLike,
  siPython: siPython as unknown as SimpleIconLike,
  siReact: siReact as unknown as SimpleIconLike,
  siRedis: siRedis as unknown as SimpleIconLike,
  siSpringboot: siSpringboot as unknown as SimpleIconLike,
  siTailwindcss: siTailwindcss as unknown as SimpleIconLike,
  siThreedotjs: siThreedotjs as unknown as SimpleIconLike,
  siTypescript: siTypescript as unknown as SimpleIconLike,
  siWordpress: siWordpress as unknown as SimpleIconLike,
};

export interface ResolvedIcon {
  viewBox: string;
  body: string;
  hex: string;
  isCustom: boolean;
}

const CUSTOM_PREFIX = 'custom:';

export function resolveIcon(iconKey: string, fallbackColor: string): ResolvedIcon {
  if (iconKey.startsWith(CUSTOM_PREFIX)) {
    const key = iconKey.slice(CUSTOM_PREFIX.length);
    const custom: CustomIcon | undefined = CUSTOM_ICONS[key];
    if (custom) {
      return { viewBox: custom.viewBox, body: custom.body, hex: fallbackColor, isCustom: true };
    }
  } else {
    const simple = SIMPLE_ICONS[iconKey];
    if (simple) {
      return {
        viewBox: '0 0 24 24',
        body: `<path d="${simple.path}" fill="{{color}}" />`,
        hex: `#${simple.hex}`,
        isCustom: false,
      };
    }
  }

  return {
    viewBox: FALLBACK_ICON.viewBox,
    body: FALLBACK_ICON.body,
    hex: fallbackColor,
    isCustom: true,
  };
}

const PLACEHOLDER_DEMO_PATTERN = /example\.(com|org|net)/i;

export function isPlaceholderDemo(demo: string | null | undefined): boolean {
  if (!demo) return false;
  return PLACEHOLDER_DEMO_PATTERN.test(demo);
}

export function getApiOrigin(): string {
  if (typeof window === 'undefined') return '';
  const { hostname, protocol } = window.location;
  const isLocal =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.localhost');
  return isLocal ? `${protocol}//${hostname}:3001` : '';
}

export async function fetchUniverse(signal?: AbortSignal): Promise<UniverseData> {
  const origin = getApiOrigin();
  const response = await fetch(`${origin}/api/universe`, { signal });
  if (!response.ok) {
    throw new Error(`No se pudo cargar el universo (${response.status})`);
  }
  const data = (await response.json()) as UniverseData;

  return {
    technologies: data.technologies ?? [],
    projects: (data.projects ?? []).map((project) => ({
      ...project,
      demo: isPlaceholderDemo(project.demo) ? null : project.demo,
    })),
    relations: data.relations ?? {},
  };
}

export function projectsForTechnology(
  data: UniverseData,
  technologyId: string
): UniverseProject[] {
  const ids = data.relations[technologyId] ?? [];
  return ids
    .map((id) => data.projects.find((project) => project.id === id))
    .filter((project): project is UniverseProject => Boolean(project));
}

export function technologyById(
  data: UniverseData,
  technologyId: string
): UniverseTechnology | undefined {
  return data.technologies.find((tech) => tech.id === technologyId);
}