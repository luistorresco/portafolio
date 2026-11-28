import * as THREE from 'three';
import { resolveIcon, type UniverseTechnology } from './TechnologyData.js';

const TEXTURE_SIZE = 256;
const LOGO_INSET = 46;

const logoCache = new Map<string, Promise<THREE.CanvasTexture>>();
const labelCache = new Map<string, THREE.CanvasTexture>();

let glowTexture: THREE.CanvasTexture | null = null;
let particleTexture: THREE.CanvasTexture | null = null;

function parseHex(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const int = Number.parseInt(full, 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = parseHex(hex);
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Very dark brand colors (Pandas, NumPy, Three.js wordmark) would vanish on the
 * deep-space backdrop, so they are lifted toward white while keeping the hue.
 */
function ensureVisibleColor(hex: string): string {
  if (relativeLuminance(hex) > 0.16) return hex;
  const { r, g, b } = parseHex(hex);
  const mix = (value: number) => Math.round(value + (255 - value) * 0.55);
  const toHex = (value: number) => value.toString(16).padStart(2, '0');
  return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`;
}

function buildSvgMarkup(tech: UniverseTechnology): { markup: string; color: string } {
  const icon = resolveIcon(tech.icon, tech.color);
  const color = ensureVisibleColor(tech.color || icon.hex);
  const body = icon.body.replaceAll('{{color}}', color);
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${icon.viewBox}" width="${TEXTURE_SIZE}" height="${TEXTURE_SIZE}">${body}</svg>`;
  return { markup, color };
}

function loadSvgImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo rasterizar el logotipo'));
    };
    image.src = url;
  });
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  color: string
): void {
  const center = TEXTURE_SIZE / 2;

  const halo = ctx.createRadialGradient(center, center, 10, center, center, center);
  halo.addColorStop(0, `${color}55`);
  halo.addColorStop(0.55, `${color}18`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  ctx.beginPath();
  ctx.arc(center, center, center - 14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8, 8, 14, 0.72)';
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = `${color}80`;
  ctx.stroke();

  const inner = TEXTURE_SIZE - LOGO_INSET * 2;
  ctx.drawImage(image, LOGO_INSET, LOGO_INSET, inner, inner);
}

export function getLogoTexture(tech: UniverseTechnology): Promise<THREE.CanvasTexture> {
  const cached = logoCache.get(tech.id);
  if (cached) return cached;

  const promise = (async () => {
    const { markup, color } = buildSvgMarkup(tech);
    const texture = new THREE.CanvasTexture(document.createElement('canvas'));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;

    try {
      const image = await loadSvgImage(markup);
      const canvas = texture.image as HTMLCanvasElement;
      canvas.width = TEXTURE_SIZE;
      canvas.height = TEXTURE_SIZE;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
        drawBadge(ctx, image, color);
      }
      texture.needsUpdate = true;
    } catch {
      const canvas = texture.image as HTMLCanvasElement;
      canvas.width = TEXTURE_SIZE;
      canvas.height = TEXTURE_SIZE;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(10,10,16,0.8)';
        ctx.beginPath();
        ctx.arc(TEXTURE_SIZE / 2, TEXTURE_SIZE / 2, TEXTURE_SIZE / 2 - 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.font = 'bold 110px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tech.name.slice(0, 1).toUpperCase(), TEXTURE_SIZE / 2, TEXTURE_SIZE / 2 + 4);
      }
      texture.needsUpdate = true;
    }

    return texture;
  })();

  logoCache.set(tech.id, promise);
  return promise;
}

export function getGlowTexture(): THREE.CanvasTexture {
  if (glowTexture) return glowTexture;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    gradient.addColorStop(0.6, 'rgba(255,255,255,0.12)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  glowTexture = new THREE.CanvasTexture(canvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  return glowTexture;
}

/**
 * Soft circular sprite shared by both star-dust layers (`PointsMaterial.map`).
 * Alpha is 0 outside the circle, so a square particle is never rasterised.
 */
export function getParticleTexture(): THREE.CanvasTexture {
  if (particleTexture) return particleTexture;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const center = size / 2;
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.22, 'rgba(255,255,255,0.72)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    gradient.addColorStop(0.78, 'rgba(255,255,255,0.05)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  particleTexture = new THREE.CanvasTexture(canvas);
  particleTexture.colorSpace = THREE.SRGBColorSpace;
  return particleTexture;
}

export function getLabelTexture(text: string): THREE.CanvasTexture {
  const cached = labelCache.get(text);
  if (cached) return cached;

  const width = 512;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    ctx.font = '600 46px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(5, 5, 10, 0.85)';
    ctx.strokeText(text, width / 2, height / 2);

    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, '#93C5FD');
    gradient.addColorStop(1, '#C4B5FD');
    ctx.fillStyle = gradient;
    ctx.fillText(text, width / 2, height / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  labelCache.set(text, texture);
  return texture;
}

export function disposeLogoTextures(): void {
  for (const promise of logoCache.values()) {
    promise.then((texture) => texture.dispose()).catch(() => undefined);
  }
  logoCache.clear();
  for (const texture of labelCache.values()) {
    texture.dispose();
  }
  labelCache.clear();
  glowTexture?.dispose();
  glowTexture = null;
  particleTexture?.dispose();
  particleTexture = null;
}