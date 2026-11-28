#!/usr/bin/env node
/**
 * Genera un borrador de projects.json a partir de los repositorios públicos de
 * GitHub del usuario, inspeccionando los ficheros reales de cada repositorio.
 *
 * Uso:
 *   cd backend && node scripts/generate-projects.mjs
 *
 * Opcional:
 *   GITHUB_TOKEN=xxx node scripts/generate-projects.mjs
 *
 * Escribe:
 *   backend/.cache/repos.json   (cache de la lista de repos)
 *   backend/.cache/raw/**       (cache de ficheros)
 *   backend/.cache/draft.json   (borrador con extractos de README)
 *
 * No modifica src/data/projects.json: la redacción final es manual.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const CACHE = path.join(ROOT, '.cache');
const RAW_CACHE = path.join(CACHE, 'raw');
const DRAFT_PATH = path.join(CACHE, 'draft.json');
const CATALOG_PATH = path.join(ROOT, 'src/data/universe.json');

const OWNER = 'luistorresco';
const API = 'https://api.github.com';
const RAW = 'https://raw.githubusercontent.com';
const TOKEN = process.env.GITHUB_TOKEN ?? '';
const CONCURRENCY = 8;

/* ------------------------------------------------------------------ utils */

async function ensureDir(dir) {
  await mkdir(dir, { recursive: true });
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return null;
  }
}

async function request(url, { accept, attempts = 4 } = {}) {
  const headers = { 'User-Agent': 'portfolio-generator' };
  if (accept) headers.Accept = accept;
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;

  let lastError = null;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const response = await fetch(url, { headers });

    if (response.ok) return response;

    if (response.status === 404) return null;

    if (response.status === 403 || response.status === 429) {
      const reset = Number(response.headers.get('x-ratelimit-reset'));
      const waitMs = Number.isFinite(reset) && reset > 0
        ? Math.max(1000, (reset * 1000 - Date.now()) + 500)
        : 2000 * (attempt + 1);
      console.warn(`  rate limit, esperando ${Math.ceil(waitMs / 1000)}s`);
      await sleep(waitMs);
      lastError = new Error(`rate limited (${response.status})`);
      continue;
    }

    lastError = new Error(`HTTP ${response.status} en ${url}`);
    break;
  }

  throw lastError ?? new Error(`fallo al pedir ${url}`);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function run() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

/* -------------------------------------------------------------- detection */

const LANGUAGE_MAP = {
  Java: ['java'],
  Python: ['python'],
  PHP: ['php'],
  JavaScript: ['javascript'],
  TypeScript: ['typescript'],
  Kotlin: ['kotlin'],
  Dart: ['dart'],
  Shell: ['bash'],
  HTML: ['html'],
  CSS: ['css'],
  SCSS: ['css'],
  Astro: ['astro'],
  TSQL: ['sql-server'],
  Dockerfile: ['docker'],
  'Jupyter Notebook': ['python'],
};

const TOPIC_MAP = {
  docker: 'docker',
  'docker-compose': 'docker-compose',
  'docker-swarm': 'docker-swarm',
  swarm: 'docker-swarm',
  kubernetes: 'kubernetes',
  k8s: 'kubernetes',
  jenkins: 'jenkins',
  portainer: 'portainer',
  proxmox: 'proxmox',
  linux: 'linux',
  git: 'git',
  github: 'github',
  gitea: 'gitea',
  aws: 'aws',
  gcp: 'gcp',
  azure: 'azure',
  prometheus: 'prometheus',
  grafana: 'grafana',
  mysql: 'mysql',
  postgresql: 'postgresql',
  postgres: 'postgresql',
  redis: 'redis',
  jwt: 'jwt',
  mosquitto: 'mosquitto',
  mqtt: 'mosquitto',
  n8n: 'n8n',
  chatwoot: 'chatwoot',
  wordpress: 'wordpress',
  odoo: 'odoo',
  java: 'java',
  python: 'python',
  php: 'php',
  javascript: 'javascript',
  typescript: 'typescript',
  kotlin: 'kotlin',
  dart: 'dart',
  bash: 'bash',
  react: 'react',
  'react-native': 'react-native',
  flutter: 'flutter',
  'kotlin-multiplatform': 'kotlin-multiplatform',
  nodejs: 'nodejs',
  node: 'nodejs',
  tailwindcss: 'tailwindcss',
  'tailwind-css': 'tailwindcss',
  'threejs': 'threejs',
  'three.js': 'threejs',
  pandas: 'pandas',
  numpy: 'numpy',
  'spring-boot': 'spring-boot',
  springboot: 'spring-boot',
  fastapi: 'fastapi',
  astro: 'astro',
  html: 'html',
  css: 'css',
  'sql-server': 'sql-server',
  dotnet: 'sql-server',
};

const KEYWORD_RULES = [
  [/\bn8n\b/i, 'n8n'],
  [/\bchatwoot\b/i, 'chatwoot'],
  [/\bwordpress\b/i, 'wordpress'],
  [/\bodoo\b/i, 'odoo'],
  [/\bkubernetes\b|\bk8s\b/i, 'kubernetes'],
  [/\bdocker\s*swarm\b|\bswarm\b/i, 'docker-swarm'],
  [/\bdocker\s*compose\b/i, 'docker-compose'],
  [/\bfastapi\b/i, 'fastapi'],
  [/\bspring\s*boot\b/i, 'spring-boot'],
  [/\bnestjs\b/i, 'nodejs'],
  [/\bexpress\b/i, 'nodejs'],
  [/\breact\s*native\b/i, 'react-native'],
  [/\bflutter\b/i, 'flutter'],
  [/\bprometheus\b/i, 'prometheus'],
  [/\bgrafana\b/i, 'grafana'],
  [/\bwordpress\b/i, 'wordpress'],
  [/\bproxmox\b/i, 'proxmox'],
  [/\bportainer\b/i, 'portainer'],
  [/\bjenkins\b/i, 'jenkins'],
  [/\bmosquitto\b/i, 'mosquitto'],
  [/\bterraform\b/i, null],
];

const BASE_FILES = [
  'README.md',
  'readme.md',
  'Dockerfile',
  'docker-compose.yml',
  'docker-compose.yaml',
  'deployment.yaml',
  'kustomization.yaml',
  'package.json',
  'tsconfig.json',
  'requirements.txt',
  'pyproject.toml',
  'Pipfile',
  'setup.py',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'pubspec.yaml',
  'composer.json',
  'Jenkinsfile',
  'wp-config.php',
  '__manifest__.py',
];

const EXTRA_BY_LANGUAGE = {
  JavaScript: ['astro.config.mjs', 'astro.config.js', 'tailwind.config.js'],
  TypeScript: ['astro.config.mjs', 'astro.config.js', 'tailwind.config.js'],
  HTML: ['tailwind.config.js', 'package.json'],
  CSS: ['tailwind.config.js', 'package.json'],
  Astro: ['astro.config.mjs', 'astro.config.ts', 'tailwind.config.js'],
  'Jupyter Notebook': ['requirements.txt'],
  Shell: ['docker-compose.yml'],
};

const IMAGE_RULES = [
  [/postgres/i, 'postgresql'],
  [/^redis[:@/]/i, 'redis'],
  [/\bredis\b/i, 'redis'],
  [/mysql/i, 'mysql'],
  [/mariadb/i, 'mysql'],
  [/\bn8n\b/i, 'n8n'],
  [/chatwoot/i, 'chatwoot'],
  [/wordpress/i, 'wordpress'],
  [/portainer/i, 'portainer'],
  [/nginx[-_]proxy[-_]manager/i, 'nginx-proxy-manager'],
  [/grafana/i, 'grafana'],
  [/prometheus/i, 'prometheus'],
  [/odoo/i, 'odoo'],
  [/mosquitto/i, 'mosquitto'],
];

function parseJsonContent(content) {
  if (!content) return null;
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function detectTechnologies(repo, files) {
  const ids = new Set();
  const add = (...values) => values.forEach((value) => value && ids.add(value));

  // 1. Lenguaje dominante
  add(...(LANGUAGE_MAP[repo.language] ?? []));

  // 2. Topics
  for (const topic of repo.topics ?? []) {
    add(TOPIC_MAP[String(topic).toLowerCase()]);
  }

  // 3. Nombre y descripción
  const haystack = `${repo.name} ${repo.description ?? ''}`;
  for (const [pattern, id] of KEYWORD_RULES) {
    if (pattern.test(haystack)) add(id);
  }

  // 4. package.json
  const pkg = parseJsonContent(files.get('package.json'));
  if (pkg) {
    add('nodejs');
    const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    if (deps.react) add('react');
    if (deps['react-native']) add('react-native');
    if (deps.tailwindcss) add('tailwindcss');
    if (deps.three) add('threejs');
    if (deps.typescript) add('typescript');
    if (deps.redis || deps.ioredis) add('redis');
    if (deps.pg || deps.postgres) add('postgresql');
    if (deps.mysql2 || deps.mysql) add('mysql');
  }

  // 5. tsconfig / astro / tailwind
  if (files.has('tsconfig.json') && files.get('tsconfig.json')) add('typescript');
  for (const key of ['astro.config.mjs', 'astro.config.ts', 'astro.config.js']) {
    if (files.get(key)) add('astro');
  }
  for (const key of ['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.cjs']) {
    if (files.get(key)) add('tailwindcss');
  }

  // 6. Python
  const pythonManifest = ['requirements.txt', 'pyproject.toml', 'Pipfile', 'setup.py']
    .map((key) => files.get(key))
    .filter(Boolean)
    .join('\n')
    .toLowerCase();
  if (pythonManifest) {
    add('python');
    if (/fastapi/.test(pythonManifest)) add('fastapi');
    if (/\bpandas\b/.test(pythonManifest)) add('pandas');
    if (/\bnumpy\b/.test(pythonManifest)) add('numpy');
    if (/\bredis\b/.test(pythonManifest)) add('redis');
    if (/psycopg|postgres/.test(pythonManifest)) add('postgresql');
    if (/mysqlclient|mysql-connector|pymysql/.test(pythonManifest)) add('mysql');
  }

  // 7. JVM
  const pom = files.get('pom.xml') ?? '';
  if (pom) {
    add('java');
    if (/spring-boot/i.test(pom)) add('spring-boot');
  }
  const gradle = [files.get('build.gradle'), files.get('build.gradle.kts')].filter(Boolean).join('\n');
  if (gradle) {
    if (/kotlin/i.test(gradle)) add('kotlin');
    else add('java');
    if (/spring/i.test(gradle)) add('spring-boot');
  }

  // 8. Flutter / PHP
  if (files.get('pubspec.yaml')) add('dart', 'flutter');
  if (files.get('composer.json')) add('php');

  // 9. Docker
  const compose = [files.get('docker-compose.yml'), files.get('docker-compose.yaml')].filter(Boolean).join('\n');
  if (files.get('Dockerfile') || compose) add('docker');
  if (compose) {
    add('docker-compose');
    for (const line of compose.split('\n')) {
      const match = line.match(/image:\s*["']?([^"'\s]+)/i);
      if (!match) continue;
      for (const [pattern, id] of IMAGE_RULES) {
        if (pattern.test(match[1])) add(id);
      }
    }
  }

  // 10. CI / k8s / CMS
  if (files.get('Jenkinsfile')) add('jenkins');
  if (
    files.get('deployment.yaml') ||
    files.get('kustomization.yaml') ||
    files.has('k8s') ||
    files.has('kubernetes')
  ) {
    add('kubernetes');
  }
  if (files.get('wp-config.php')) add('wordpress');
  if (files.get('__manifest__.py')) add('odoo');

  // 11. Plataforma y control de versiones (siempre)
  add('git', 'github');

  return [...ids];
}

/* ------------------------------------------------------------------ text */

const ACADEMIC_PATTERN = /(taller|parcial|quiz|tarea|examen|ejercicio|curso|bootcamp|challenge|laboratorio|tallerciclos)/i;

function humanize(name) {
  return name
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\b(De|Del|La|El|Los|Las)\b/g, (w) => w.toLowerCase());
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeDemo(homepage) {
  if (!homepage) return null;
  let url;
  try {
    url = new URL(homepage);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol)) return null;
  if (/(^|\.)github\.com$/i.test(url.hostname)) return null;
  if (/(^|\.)example\.(com|org|net)$/i.test(url.hostname)) return null;
  return url.toString();
}

function extractReadme(content) {
  if (!content) return '';

  let text = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/[*_>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length <= 600) return text;

  const sentences = text.split(/(?<=[.!?])\s+/);
  let out = '';
  for (const sentence of sentences) {
    if (sentence.length < 25) continue;
    if ((out + ' ' + sentence).trim().length > 420) break;
    out = (out + ' ' + sentence).trim();
  }

  return out || text.slice(0, 420);
}

function resolveStatus(repo, hasReadme, hasDockerfile) {
  if (repo.fork) return 'Fork';
  if (repo.archived) return 'Archivado';
  if (normalizeDemo(repo.homepage)) return 'Activo';
  if (ACADEMIC_PATTERN.test(repo.name)) return 'Académico';
  if (!hasReadme && !hasDockerfile) return 'Académico';
  return 'Completado';
}

/* ------------------------------------------------------------------ main */

async function fetchRepos() {
  const cached = await readJson(path.join(CACHE, 'repos.json'));
  if (cached && Array.isArray(cached) && cached.length > 0) {
    console.log(`· caché de repos: ${cached.length}`);
    return cached;
  }

  const repos = [];
  for (let page = 1; page <= 10; page += 1) {
    const url = `${API}/users/${OWNER}/repos?per_page=100&page=${page}&sort=updated&direction=desc`;
    const response = await request(url, { accept: 'application/vnd.github+json' });
    if (!response) break;
    const batch = await response.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    repos.push(...batch);
    console.log(`· página ${page}: +${batch.length} (${repos.length})`);
    if (batch.length < 100) break;
  }

  await writeFile(path.join(CACHE, 'repos.json'), JSON.stringify(repos, null, 2));
  return repos;
}

async function fetchRaw(repo, branch, filePath) {
  const key = path.join(RAW_CACHE, repo.name, branch, filePath);
  try {
    return await readFile(key, 'utf8');
  } catch {
    /* not cached */
  }

  const url = `${RAW}/${OWNER}/${repo.name}/${branch}/${filePath}`;
  let content = null;

  try {
    const response = await request(url, { attempts: 2 });
    content = response ? await response.text() : null;
  } catch {
    content = null;
  }

  if (content !== null) {
    await ensureDir(path.dirname(key));
    await writeFile(key, content);
  }

  return content;
}

function candidateFiles(repo) {
  const set = new Set(BASE_FILES);
  for (const extra of EXTRA_BY_LANGUAGE[repo.language] ?? []) {
    set.add(extra);
  }
  return [...set];
}

async function main() {
  await ensureDir(CACHE);
  await ensureDir(RAW_CACHE);

  const catalog = await readJson(CATALOG_PATH);
  if (!catalog) throw new Error('no se pudo leer src/data/universe.json');

  const byId = new Map(catalog.technologies.map((tech) => [tech.id, tech]));
  const order = new Map(catalog.technologies.map((tech, index) => [tech.id, index]));

  const repos = await fetchRepos();
  console.log(`· repos totales: ${repos.length}`);

  const drafts = await mapWithConcurrency(repos, CONCURRENCY, async (repo) => {
    const branch = repo.default_branch || 'main';
    const files = new Map();

    const candidates = candidateFiles(repo);
    const contents = await mapWithConcurrency(candidates, 6, async (filePath) => {
      const content = await fetchRaw(repo, branch, filePath);
      return [filePath, content];
    });

    for (const [filePath, content] of contents) {
      if (content !== null) files.set(filePath, content);
    }

    const ids = detectTechnologies(repo, files);

    ids.sort((a, b) => (order.get(a) ?? 99) - (order.get(b) ?? 99));

    const stack = ids.map((id) => byId.get(id)?.name).filter(Boolean);
    const readme = files.get('README.md') ?? files.get('readme.md') ?? '';
    const hasReadme = readme.trim().length > 0;
    const hasDockerfile = files.has('Dockerfile');

    const baseDescription = (repo.description ?? '').trim();
    const excerpt = extractReadme(readme);

    let description = baseDescription;
    if (!description && excerpt) description = excerpt.slice(0, 180);
    if (!description) {
      const label = stack.slice(0, 3).join(', ') || repo.language || 'desarrollo web';
      description = `Proyecto académico desarrollado con ${label}.`;
    }

    const details = excerpt && excerpt !== description
      ? excerpt
      : `Repositorio ${repo.fork ? ' bifurcado' : 'propio'} de ${repo.language ?? 'código'} con ${stack.length} tecnologías identificadas por inspección de ficheros.`;

    const entry = {
      id: slugify(repo.name),
      title: humanize(repo.name),
      description: description.slice(0, 300),
      stack,
      github: repo.html_url,
      demo: normalizeDemo(repo.homepage),
      status: resolveStatus(repo, hasReadme, hasDockerfile),
      date: (repo.pushed_at ?? '').slice(0, 7),
      details: details.slice(0, 600),
      technologies: ids,
      source: {
        name: repo.name,
        language: repo.language,
        fork: repo.fork,
        archived: repo.archived,
        homepage: repo.homepage,
        topics: repo.topics ?? [],
        default_branch: branch,
        files_found: [...files.keys()],
        readme_excerpt: excerpt.slice(0, 400),
      },
    };

    if (!stack.length) {
      console.warn(`  ! sin tecnologías: ${repo.name}`);
    }

    return entry;
  });

  const errors = drafts.filter((entry) => !entry);
  const valid = drafts.filter(Boolean);

  valid.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

  await writeFile(DRAFT_PATH, JSON.stringify(valid, null, 2));

  console.log('');
  console.log(`✔ ${valid.length} entradas en .cache/draft.json`);
  if (errors.length) console.log(`✖ ${errors.length} repos con error`);
  const emptyStack = valid.filter((entry) => entry.stack.length === 0);
  console.log(`· sin tecnologías: ${emptyStack.length}`);
  const forks = valid.filter((entry) => entry.source.fork).length;
  console.log(`· forks: ${forks}`);
  console.log(`· con demo: ${valid.filter((entry) => entry.demo).length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});