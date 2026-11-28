import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Resolve current directory for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data');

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

export interface UniverseCatalog {
  technologies: UniverseTechnology[];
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
  technologies: UniverseTechnology[]
): string[] {
  const normalizedStack = stack.map((entry) => entry.trim().toLowerCase());
  const matched: string[] = [];

  for (const tech of technologies) {
    const candidates = [tech.name, ...(tech.aliases ?? [])].map((value) =>
      value.trim().toLowerCase()
    );
    if (candidates.some((candidate) => normalizedStack.includes(candidate))) {
      matched.push(tech.id);
    }
  }

  return matched;
}

export interface ContactMessage {
  name: string;
  email: string;
  company?: string;
  message: string;
  timestamp: string;
}

class DataService {
  private async readJsonFile<T>(filename: string): Promise<T> {
    const filePath = path.join(DATA_DIR, filename);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as T;
    } catch (error) {
      console.error(`Error reading data file: ${filename}`, error);
      throw new Error(`Database connection failed: unable to read ${filename}`);
    }
  }

  private async writeJsonFile<T>(filename: string, data: T): Promise<void> {
    const filePath = path.join(DATA_DIR, filename);
    try {
      // Ensure directory exists
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.error(`Error writing data file: ${filename}`, error);
      throw new Error(`Database write failed: unable to update ${filename}`);
    }
  }

  public async getProjects(): Promise<Project[]> {
    return this.readJsonFile<Project[]>('projects.json');
  }

  public async getTechnologies(): Promise<Technology[]> {
    return this.readJsonFile<Technology[]>('technologies.json');
  }

  public async getStats(): Promise<Stats> {
    return this.readJsonFile<Stats>('stats.json');
  }

  public async getUniverse(): Promise<UniverseData> {
    const [catalog, projects] = await Promise.all([
      this.readJsonFile<UniverseCatalog>('universe.json'),
      this.readJsonFile<Project[]>('projects.json'),
    ]);

    const technologies = catalog.technologies;

    const relations: Record<string, string[]> = {};
    for (const tech of technologies) {
      relations[tech.id] = [];
    }

    const universeProjects: UniverseProject[] = projects.map((project) => {
      const techIds = resolveProjectTechnologies(project.stack, technologies);
      for (const techId of techIds) {
        relations[techId].push(project.id);
      }
      return {
        ...project,
        technologies: techIds,
        demo: sanitizeDemo(project.demo),
      };
    });

    return { technologies, projects: universeProjects, relations };
  }

  public async saveContactMessage(message: ContactMessage): Promise<void> {
    let messages: ContactMessage[] = [];
    try {
      messages = await this.readJsonFile<ContactMessage[]>('contacts.json');
    } catch {
      // File may not exist yet, start with empty list
      messages = [];
    }
    messages.push(message);
    await this.writeJsonFile<ContactMessage[]>('contacts.json', messages);
    console.log(`[Contact Form Received] Name: ${message.name}, Email: ${message.email}, Message: ${message.message}`);
  }
}

export const dataService = new DataService();
export default dataService;
