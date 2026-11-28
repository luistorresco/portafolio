import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// Resolve current directory for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const PLACEHOLDER_DEMO_PATTERN = /example\.(com|org|net)/i;
function sanitizeDemo(demo) {
    if (!demo)
        return null;
    if (PLACEHOLDER_DEMO_PATTERN.test(demo))
        return null;
    return demo;
}
/**
 * Resolves which catalog technologies a project's stack refers to.
 * Only catalog technologies are considered, so unknown stack entries are ignored.
 */
function resolveProjectTechnologies(stack, technologies) {
    const normalizedStack = stack.map((entry) => entry.trim().toLowerCase());
    const matched = [];
    for (const tech of technologies) {
        const candidates = [tech.name, ...(tech.aliases ?? [])].map((value) => value.trim().toLowerCase());
        if (candidates.some((candidate) => normalizedStack.includes(candidate))) {
            matched.push(tech.id);
        }
    }
    return matched;
}
class DataService {
    async readJsonFile(filename) {
        const filePath = path.join(DATA_DIR, filename);
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            return JSON.parse(content);
        }
        catch (error) {
            console.error(`Error reading data file: ${filename}`, error);
            throw new Error(`Database connection failed: unable to read ${filename}`);
        }
    }
    async writeJsonFile(filename, data) {
        const filePath = path.join(DATA_DIR, filename);
        try {
            // Ensure directory exists
            await fs.mkdir(DATA_DIR, { recursive: true });
            await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
        }
        catch (error) {
            console.error(`Error writing data file: ${filename}`, error);
            throw new Error(`Database write failed: unable to update ${filename}`);
        }
    }
    async getProjects() {
        return this.readJsonFile('projects.json');
    }
    async getTechnologies() {
        return this.readJsonFile('technologies.json');
    }
    async getStats() {
        return this.readJsonFile('stats.json');
    }
    async getUniverse() {
        const [catalog, projects] = await Promise.all([
            this.readJsonFile('universe.json'),
            this.readJsonFile('projects.json'),
        ]);
        const technologies = catalog.technologies;
        const relations = {};
        for (const tech of technologies) {
            relations[tech.id] = [];
        }
        const universeProjects = projects.map((project) => {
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
    async saveContactMessage(message) {
        let messages = [];
        try {
            messages = await this.readJsonFile('contacts.json');
        }
        catch {
            // File may not exist yet, start with empty list
            messages = [];
        }
        messages.push(message);
        await this.writeJsonFile('contacts.json', messages);
        console.log(`[Contact Form Received] Name: ${message.name}, Email: ${message.email}, Message: ${message.message}`);
    }
}
export const dataService = new DataService();
export default dataService;
