import * as THREE from 'three';
import { gsap } from 'gsap';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { TechnologyField } from './TechnologyField.js';
import { TechnologyInteraction } from './TechnologyInteraction.js';
import { disposeLogoTextures, getParticleTexture } from './logoTextures.js';
import type { TechnologyAsteroid } from './TechnologyAsteroid.js';
import type { UniverseData } from './TechnologyData.js';

export interface SceneCallbacks {
  onHover?: (technologyId: string | null) => void;
  onSelect?: (technologyId: string | null) => void;
  onReady?: () => void;
}

export interface SceneOptions {
  reducedMotion?: boolean;
  lowPower?: boolean;
  interactive?: boolean;
}

const CAMERA_HOME = new THREE.Vector3(0, 0, 0);
const CAMERA_FOV = 70;
const FOCUS_FOV = 52;
const FOCUS_POSITION = new THREE.Vector3(0, 0.15, -4.8);
const FOG_DENSITY = 0.0165;

interface ParticleLayer {
  count: number;
  size: number;
  opacity: number;
}

/** Two sizes only: fine dust and slightly larger motes. */
const PARTICLE_LAYERS: ParticleLayer[] = [
  { count: 1000, size: 0.16, opacity: 0.38 },
  { count: 450, size: 0.5, opacity: 0.62 },
];

const PARTICLE_LAYERS_LOW_POWER: ParticleLayer[] = [
  { count: 400, size: 0.16, opacity: 0.38 },
  { count: 180, size: 0.5, opacity: 0.62 },
];

export class TechnologyScene {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly field: TechnologyField;

  private readonly container: HTMLElement;
  private readonly callbacks: SceneCallbacks;
  private readonly options: Required<SceneOptions>;

  private readonly clock = new THREE.Clock();
  private readonly interaction: TechnologyInteraction;
  private readonly stars: THREE.Group;
  private resizeObserver!: ResizeObserver;
  private visibilityObserver!: IntersectionObserver;

  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;

  private frameId = 0;
  private elapsed = 0;
  private inView = true;
  private pageVisible = true;
  private selectedId: string | null = null;
  private hoveredId: string | null = null;
  private particleCount = 0;

  private readonly pointerTarget = new THREE.Vector2(0, 0);
  private readonly pointerCurrent = new THREE.Vector2(0, 0);

  private reducedMotion: boolean;

  constructor(
    container: HTMLElement,
    data: UniverseData,
    callbacks: SceneCallbacks = {},
    options: SceneOptions = {}
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.reducedMotion = Boolean(options.reducedMotion);
    this.options = {
      reducedMotion: this.reducedMotion,
      lowPower: options.lowPower ?? false,
      interactive: options.interactive ?? true,
    };

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.options.lowPower,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0x050505, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.1, 260);
    this.camera.position.copy(CAMERA_HOME);

    this.scene.background = new THREE.Color(0x050505);
    this.scene.fog = new THREE.FogExp2(0x050505, FOG_DENSITY);

    this.addLights();

    this.stars = this.createParticles();
    this.scene.add(this.stars);

    this.field = new TechnologyField(data.technologies);
    this.scene.add(this.field.group);

    this.interaction = new TechnologyInteraction(
      this.renderer.domElement,
      this.camera,
      () => this.field.asteroids.map((asteroid) => asteroid.hitMesh),
      {
        onHover: (id) => this.handleHover(id),
        onSelect: (id) => this.handleSelect(id),
        onPointerMove: (x, y) => {
          if (this.reducedMotion) return;
          this.pointerTarget.set(x, y);
        },
      }
    );

    this.setupComposer(width, height);
    this.setupObservers();

    this.clock.start();
    this.animate();
  }

  private addLights(): void {
    const ambient = new THREE.AmbientLight(0x8899ff, 0.55);
    this.scene.add(ambient);

    const key = new THREE.DirectionalLight(0x93c5fd, 1.35);
    key.position.set(-6, 8, 6);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xa78bfa, 0.85);
    rim.position.set(7, -4, -6);
    this.scene.add(rim);

    const glow = new THREE.PointLight(0x6366f1, 22, 40, 2);
    glow.position.set(0, 0, -1.5);
    this.scene.add(glow);
  }

  private createParticles(): THREE.Group {
    const layers = this.options.lowPower ? PARTICLE_LAYERS_LOW_POWER : PARTICLE_LAYERS;
    const texture = getParticleTexture();
    const group = new THREE.Group();
    group.name = 'star-dust';

    for (const layer of layers) {
      const positions = new Float32Array(layer.count * 3);
      const colors = new Float32Array(layer.count * 3);
      const color = new THREE.Color();

      for (let i = 0; i < layer.count; i += 1) {
        const radius = 26 + Math.random() * 105;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.65;
        positions[i * 3 + 2] = radius * Math.cos(phi) - 30;

        const tint = Math.random();
        if (tint > 0.82) color.setHex(0x818cf8);
        else if (tint > 0.62) color.setHex(0x60a5fa);
        else color.setHex(0xffffff);

        const intensity = 0.55 + Math.random() * 0.45;
        colors[i * 3] = color.r * intensity;
        colors[i * 3 + 1] = color.g * intensity;
        colors[i * 3 + 2] = color.b * intensity;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        map: texture,
        size: layer.size,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: layer.opacity,
        depthWrite: false,
        fog: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      group.add(points);
    }

    this.particleCount = layers.reduce((total, layer) => total + layer.count, 0);
    return group;
  }

  private setupComposer(width: number, height: number): void {
    if (this.options.lowPower || this.reducedMotion) return;

    try {
      const composer = new EffectComposer(this.renderer);
      composer.addPass(new RenderPass(this.scene, this.camera));

      const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.62, 0.72, 0.22);
      composer.addPass(bloom);

      composer.addPass(new OutputPass());
      composer.setSize(width, height);

      this.composer = composer;
      this.bloomPass = bloom;
    } catch {
      this.composer = null;
      this.bloomPass = null;
    }
  }

  private setupObservers(): void {
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        this.inView = entry ? entry.isIntersecting : true;
      },
      { threshold: 0.02 }
    );
    this.visibilityObserver.observe(this.container);
  }

  private handleResize(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.composer?.setSize(width, height);
  }

  private handleHover(id: string | null): void {
    if (this.hoveredId === id) return;
    this.hoveredId = id;

    if (this.selectedId) return;

    for (const asteroid of this.field.asteroids) {
      asteroid.setHovered(asteroid.tech.id === id);
    }

    this.callbacks.onHover?.(id);
  }

  private handleSelect(id: string | null): void {
    if (this.selectedId) return;
    if (!id) return;

    const asteroid = this.field.getAsteroid(id);
    if (!asteroid) return;

    this.focusAsteroid(asteroid);
    this.callbacks.onSelect?.(id);
  }

  focusAsteroid(asteroid: TechnologyAsteroid): void {
    if (this.selectedId) return;

    this.selectedId = asteroid.tech.id;
    asteroid.frozen = true;
    asteroid.setSelected(true);
    asteroid.setHovered(false);
    this.interaction.enabled = false;

    for (const other of this.field.asteroids) {
      if (other !== asteroid) {
        other.setHovered(false);
        other.setDimmed(true);
      }
    }

    const duration = this.reducedMotion ? 0.01 : 1.25;

    gsap.to(this.field.speedState, {
      value: this.reducedMotion ? 0.06 : 0,
      duration,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });

    gsap.to(this.camera.position, {
      x: CAMERA_HOME.x,
      y: CAMERA_HOME.y,
      z: CAMERA_HOME.z,
      duration,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });

    gsap.to(asteroid.group.position, {
      x: FOCUS_POSITION.x,
      y: FOCUS_POSITION.y,
      z: FOCUS_POSITION.z,
      duration,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });

    gsap.to(this.camera, {
      fov: FOCUS_FOV,
      duration,
      ease: 'power2.inOut',
      overwrite: 'auto',
      onUpdate: () => this.camera.updateProjectionMatrix(),
    });
  }

  reset(): void {
    const asteroid = this.selectedId ? this.field.getAsteroid(this.selectedId) : undefined;
    this.selectedId = null;

    for (const item of this.field.asteroids) {
      item.setDimmed(false);
      item.setSelected(false);
      item.setHovered(false);
    }

    const duration = this.reducedMotion ? 0.01 : 1.15;

    gsap.to(this.field.speedState, {
      value: 1,
      duration,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });

    gsap.to(this.camera.position, {
      x: CAMERA_HOME.x,
      y: CAMERA_HOME.y,
      z: CAMERA_HOME.z,
      duration,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });

    gsap.to(this.camera, {
      fov: CAMERA_FOV,
      duration,
      ease: 'power2.inOut',
      overwrite: 'auto',
      onUpdate: () => this.camera.updateProjectionMatrix(),
    });

    if (asteroid) {
      asteroid.resetAppearance();
      gsap.to(asteroid.group.position, {
        x: asteroid.homePosition.x,
        y: asteroid.homePosition.y,
        z: asteroid.homePosition.z,
        duration,
        ease: 'power3.inOut',
        overwrite: 'auto',
        onComplete: () => {
          asteroid.frozen = false;
        },
      });
    }

    window.setTimeout(() => {
      this.interaction.enabled = this.options.interactive;
    }, duration * 1000);
  }

  private animate = (): void => {
    this.frameId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += delta;

    const active = this.inView && this.pageVisible;

    if (!active) return;

    this.field.update(delta, this.elapsed);

    if (!this.reducedMotion) {
      this.pointerCurrent.lerp(this.pointerTarget, 0.045);
      if (!this.selectedId) {
        const targetX = this.pointerCurrent.x * 0.85;
        const targetY = this.pointerCurrent.y * 0.55;
        this.camera.position.x += (targetX - this.camera.position.x) * 0.06;
        this.camera.position.y += (targetY - this.camera.position.y) * 0.06;
      }
      this.stars.rotation.y += delta * 0.0055;
      this.stars.rotation.x += delta * 0.0018;
    }

    this.interaction.update();

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };

  setPageVisible(visible: boolean): void {
    this.pageVisible = visible;
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    this.options.reducedMotion = reduced;

    if (!reduced) return;

    if (this.bloomPass) this.bloomPass.enabled = false;

    if (this.composer) {
      this.composer.dispose();
      this.composer = null;
    }

    if (this.bloomPass) {
      this.bloomPass.dispose();
      this.bloomPass = null;
    }
  }

  dispose(): void {
    cancelAnimationFrame(this.frameId);

    gsap.killTweensOf(this.field.speedState);
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.camera);

    this.resizeObserver.disconnect();
    this.visibilityObserver.disconnect();

    this.interaction.dispose();
    this.field.dispose();

    this.stars.traverse((object) => {
      if (!(object instanceof THREE.Points)) return;
      object.geometry.dispose();
      const material = object.material;
      if (Array.isArray(material)) {
        material.forEach((item) => item.dispose());
      } else {
        material.dispose();
      }
    });
    this.stars.removeFromParent();
    this.stars.clear();

    this.bloomPass?.dispose();
    this.composer?.dispose();
    this.composer = null;
    this.bloomPass = null;

    this.renderer.dispose();
    this.renderer.domElement.remove();

    disposeLogoTextures();
  }

  get selectedTechnologyId(): string | null {
    return this.selectedId;
  }

  getDiagnostics() {
    return {
      technologies: this.field.asteroids.length,
      particles: this.particleCount,
      bloom: Boolean(this.bloomPass?.enabled),
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures,
    };
  }
}