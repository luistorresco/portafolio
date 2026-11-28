import * as THREE from 'three';
import { gsap } from 'gsap';
import type { UniverseTechnology } from './TechnologyData.js';
import { getGlowTexture, getLabelTexture, getLogoTexture } from './logoTextures.js';

export interface AsteroidOptions {
  tech: UniverseTechnology;
  radius: number;
  scale: number;
  speed: number;
  phase: number;
  wobbleAmplitude: number;
  wobbleFrequency: number;
}

const HOVER_SCALE = 1.2;
const SELECTED_SCALE = 2.1;

export class TechnologyAsteroid {
  readonly tech: UniverseTechnology;
  readonly group = new THREE.Group();
  readonly hitMesh: THREE.Mesh;
  readonly ready: Promise<void>;

  readonly baseScale: number;
  readonly radius: number;
  readonly homePosition = new THREE.Vector3();
  readonly speed: number;
  readonly phase: number;
  readonly wobbleAmplitude: number;
  readonly wobbleFrequency: number;

  frozen = false;
  hovered = false;
  selected = false;
  dimmed = false;

  private readonly logo: THREE.Sprite;
  private readonly glow: THREE.Sprite;
  private readonly label: THREE.Sprite;

  private disposed = false;

  constructor(options: AsteroidOptions) {
    this.tech = options.tech;
    this.baseScale = options.scale;
    this.radius = options.radius;
    this.speed = options.speed;
    this.phase = options.phase;
    this.wobbleAmplitude = options.wobbleAmplitude;
    this.wobbleFrequency = options.wobbleFrequency;

    const brandColor = new THREE.Color(options.tech.color || '#60A5FA');

    const glowMaterial = new THREE.SpriteMaterial({
      map: getGlowTexture(),
      color: brandColor,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.glow = new THREE.Sprite(glowMaterial);
    this.glow.scale.setScalar(options.radius * 4.6);
    this.glow.position.z = -options.radius * 0.1;
    this.group.add(this.glow);

    const logoMaterial = new THREE.SpriteMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: true,
    });
    this.logo = new THREE.Sprite(logoMaterial);
    this.logo.scale.setScalar(options.radius * 3.1);
    this.group.add(this.logo);

    const labelMaterial = new THREE.SpriteMaterial({
      map: getLabelTexture(options.tech.name),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
    });
    this.label = new THREE.Sprite(labelMaterial);
    this.label.scale.set(options.radius * 4.6, options.radius * 1.15, 1);
    this.label.position.set(0, -options.radius * 1.75, options.radius * 0.4);
    this.group.add(this.label);

    this.hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(options.radius * 1.75, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.hitMesh.userData.technologyId = options.tech.id;
    this.group.add(this.hitMesh);

    this.group.scale.setScalar(options.scale);

    this.ready = getLogoTexture(options.tech).then((texture) => {
      if (this.disposed) return;
      const material = this.logo.material;
      material.map = texture;
      material.needsUpdate = true;
      gsap.to(material, { opacity: 1, duration: 0.6, ease: 'power2.out' });
    });
  }

  update(_delta: number, elapsed: number): void {
    if (this.disposed) return;

    const pulse = 0.24 + Math.sin(elapsed * 1.4 + this.phase) * 0.05;
    if (!this.dimmed) {
      this.glow.material.opacity = this.hovered || this.selected ? 0.55 : pulse;
    }

    const glowScale = (this.hovered || this.selected ? 5.8 : 4.6) * this.radius;
    this.glow.scale.setScalar(glowScale);
  }

  setHovered(hovered: boolean): void {
    if (this.hovered === hovered) return;
    this.hovered = hovered;

    const targetScale = this.selected
      ? this.baseScale * SELECTED_SCALE
      : this.baseScale * (hovered ? HOVER_SCALE : 1);

    gsap.to(this.group.scale, {
      x: targetScale,
      y: targetScale,
      z: targetScale,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    gsap.to(this.label.material, {
      opacity: hovered && !this.selected ? 1 : 0,
      duration: 0.25,
      overwrite: 'auto',
    });

    gsap.to(this.logo.material, {
      opacity: hovered ? 1 : 0.92,
      duration: 0.3,
      overwrite: 'auto',
    });
  }

  setSelected(selected: boolean): void {
    this.selected = selected;

    if (selected) {
      gsap.to(this.label.material, {
        opacity: 0,
        duration: 0.2,
        overwrite: 'auto',
      });
    }

    const targetScale = selected
      ? this.baseScale * SELECTED_SCALE
      : this.baseScale * (this.hovered ? HOVER_SCALE : 1);

    gsap.to(this.group.scale, {
      x: targetScale,
      y: targetScale,
      z: targetScale,
      duration: 0.6,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
  }

  setDimmed(dimmed: boolean): void {
    if (this.dimmed === dimmed) return;
    this.dimmed = dimmed;

    const logoOpacity = dimmed ? 0.08 : 1;
    const glowOpacity = dimmed ? 0.03 : 0.26;

    gsap.to(this.logo.material, { opacity: logoOpacity, duration: 0.6, overwrite: 'auto' });
    gsap.to(this.glow.material, { opacity: glowOpacity, duration: 0.6, overwrite: 'auto' });
    gsap.to(this.label.material, { opacity: 0, duration: 0.2, overwrite: 'auto' });
  }

  resetAppearance(): void {
    this.hovered = false;
    this.selected = false;
    this.setDimmed(false);

    gsap.to(this.group.scale, {
      x: this.baseScale,
      y: this.baseScale,
      z: this.baseScale,
      duration: 0.6,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
    gsap.to(this.logo.material, { opacity: 1, duration: 0.5, overwrite: 'auto' });
    gsap.to(this.label.material, { opacity: 0, duration: 0.2, overwrite: 'auto' });
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    gsap.killTweensOf(this.group.scale);
    gsap.killTweensOf(this.group.position);
    gsap.killTweensOf(this.logo.material);
    gsap.killTweensOf(this.glow.material);
    gsap.killTweensOf(this.label.material);

    this.logo.material.dispose();
    this.glow.material.dispose();
    this.label.material.dispose();

    this.hitMesh.geometry.dispose();
    (this.hitMesh.material as THREE.Material).dispose();

    this.group.removeFromParent();
    this.group.clear();
  }
}