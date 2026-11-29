import projectsJson from '../data/projects.json' with { type: 'json' };
import technologiesJson from '../data/technologies.json' with { type: 'json' };
import statsJson from '../data/stats.json' with { type: 'json' };
import universeJson from '../data/universe.json' with { type: 'json' };

export interface Project {
  id: string;
  title: string;
  description: string;
  stack: string[];
  github: string;
  demo: string | null;
  status: string;
  date: string;
  details: string;
}

export interface Technology {
  id: string;
  name: string;
  category: string;
  level: number;
  description: string;
  color: string;
}

export interface Stats {
  completedProjects: number;
  masteredTechnologies: number;
  deployedServices: number;
  yearsOfExperience: number;
  automatedTasks: number;
}

export interface UniverseTechnology {
  id: string;
  name: string;
  category: string;
  description: string;
  color: string;
  icon: string;
  aliases?: string[];
  featured?: boolean;
}

export interface UniverseProject extends Project {
  technologies: string[];
  demo: string | null;
}

export interface UniverseData {
  technologies: UniverseTechnology[];
  projects: UniverseProject[];
  relations: Record<string, string[]>;
}

const projects = projectsJson as Project[];
const technologies = technologiesJson as Technology[];
const stats = statsJson as Stats;
const universeCatalog = universeJson as { technologies: UniverseTechnology[] };

const PLACEHOLDER_DEMO_PATTERN = /example\.(com|org|net)/i;

function sanitizeDemo(demo: string | null): string | null {
  if (!demo) return null;
  if (PLACEHOLDER_DEMO_PATTERN.test(demo)) return null;
  return demo;
}

/**
 * Resolves which catalog technologies a project's stack refers to.
 * Only catalog technologies are considered, so unknown stack entries are ignored.
 */
function resolveProjectTechnologies(
  stack: string[],
  catalog: UniverseTechnology[]
): string[] {
  const normalizedStack = stack.map((entry) => entry.trim().toLowerCase());
  const matched: string[] = [];

  for (const tech of catalog) {
    const candidates = [tech.name, ...(tech.aliases ?? [])].map((value) =>
      value.trim().toLowerCase()
    );
    if (candidates.some((candidate) => normalizedStack.includes(candidate))) {
      matched.push(tech.id);
    }
  }

  return matched;
}

export function getProjects(): Project[] {
  return projects;
}

export function getTechnologies(): Technology[] {
  return technologies;
}

export function getStats(): Stats {
  return stats;
}

/**
 * Static equivalent of the former `/api/universe` endpoint.
 * Builds the technology catalog plus the technology ↔ project relations
 * entirely on the client, with no network request.
 */
export function getUniverse(): UniverseData {
  const catalog = universeCatalog.technologies;

  const relations: Record<string, string[]> = {};
  for (const tech of catalog) {
    relations[tech.id] = [];
  }

  const universeProjects: UniverseProject[] = projects.map((project) => {
    const techIds = resolveProjectTechnologies(project.stack, catalog);
    for (const techId of techIds) {
      relations[techId].push(project.id);
    }
    return {
      ...project,
      technologies: techIds,
      demo: sanitizeDemo(project.demo),
    };
  });

  return { technologies: catalog, projects: universeProjects, relations };
}
