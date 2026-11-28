import * as THREE from 'three';
import { TechnologyAsteroid } from './TechnologyAsteroid.js';
import type { UniverseTechnology } from './TechnologyData.js';

export interface FieldOptions {
  depth?: number;
  spawnNear?: number;
  recycleZ?: number;
  innerRadius?: number;
  outerRadius?: number;
  flatten?: number;
  density?: number;
}

interface AsteroidRuntime {
  asteroid: TechnologyAsteroid;
  baseX: number;
  baseY: number;
}

const DEFAULT_OPTIONS: Required<FieldOptions> = {
  depth: 90,
  spawnNear: 8,
  recycleZ: 7,
  innerRadius: 4.5,
  outerRadius: 15,
  flatten: 0.62,
  density: 1,
};

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export class TechnologyField {
  readonly group = new THREE.Group();
  readonly asteroids: TechnologyAsteroid[] = [];
  readonly byId = new Map<string, TechnologyAsteroid>();
  readonly speedState = { value: 1 };

  private readonly runtime: AsteroidRuntime[] = [];
  private readonly options: Required<FieldOptions>;

  constructor(technologies: UniverseTechnology[], options: FieldOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.build(technologies);
  }

  private build(technologies: UniverseTechnology[]): void {
    const { depth, spawnNear, innerRadius, outerRadius, flatten } = this.options;

    technologies.forEach((tech, index) => {
      const angle = Math.random() * Math.PI * 2;
      const radius = randomBetween(innerRadius, outerRadius);
      const baseX = Math.cos(angle) * radius;
      const baseY = Math.sin(angle) * radius * flatten;
      const z = -spawnNear - Math.random() * depth;

      const scale = tech.featured ? randomBetween(1.08, 1.25) : randomBetween(0.72, 1.02);
      const size = randomBetween(0.5, 0.78) * (tech.featured ? 1.12 : 1);

      const asteroid = new TechnologyAsteroid({
        tech,
        radius: size,
        scale,
        speed: randomBetween(4.5, 9.5) * (1 + index / (technologies.length * 3)),
        phase: Math.random() * Math.PI * 2,
        wobbleAmplitude: randomBetween(0.35, 1.5),
        wobbleFrequency: randomBetween(0.25, 0.7),
      });

      asteroid.group.position.set(baseX, baseY, z);
      asteroid.homePosition.copy(asteroid.group.position);
      this.group.add(asteroid.group);
      this.asteroids.push(asteroid);
      this.byId.set(tech.id, asteroid);
      this.runtime.push({ asteroid, baseX, baseY });
    });
  }

  getAsteroid(id: string): TechnologyAsteroid | undefined {
    return this.byId.get(id);
  }

  get size(): number {
    return this.asteroids.length;
  }

  setSpeedMultiplier(value: number): void {
    this.speedState.value = value;
  }

  private recycle(entry: AsteroidRuntime): void {
    const { depth, spawnNear, innerRadius, outerRadius, flatten, recycleZ } = this.options;
    const angle = Math.random() * Math.PI * 2;
    const radius = randomBetween(innerRadius, outerRadius);

    entry.baseX = Math.cos(angle) * radius;
    entry.baseY = Math.sin(angle) * radius * flatten;
    entry.asteroid.group.position.set(
      entry.baseX,
      entry.baseY,
      -spawnNear - Math.random() * depth
    );
    entry.asteroid.homePosition.copy(entry.asteroid.group.position);
    entry.asteroid.group.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    if (entry.asteroid.group.position.z > recycleZ) {
      entry.asteroid.group.position.z = -depth;
    }
  }

  update(delta: number, elapsed: number): void {
    const speed = this.speedState.value;

    for (const entry of this.runtime) {
      const { asteroid } = entry;

      if (!asteroid.frozen) {
        asteroid.group.position.z += asteroid.speed * speed * delta;

        if (asteroid.group.position.z > this.options.recycleZ) {
          this.recycle(entry);
        } else {
          const drift = elapsed * asteroid.wobbleFrequency + asteroid.phase;
          asteroid.group.position.x = entry.baseX + Math.sin(drift) * asteroid.wobbleAmplitude;
          asteroid.group.position.y =
            entry.baseY + Math.cos(drift * 0.8) * asteroid.wobbleAmplitude * 0.7;
        }
      }

      asteroid.update(delta, elapsed);
    }
  }

  dispose(): void {
    for (const asteroid of this.asteroids) {
      asteroid.dispose();
    }
    this.asteroids.length = 0;
    this.runtime.length = 0;
    this.byId.clear();
    this.group.removeFromParent();
    this.group.clear();
  }
}