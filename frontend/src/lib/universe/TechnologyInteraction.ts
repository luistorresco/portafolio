import * as THREE from 'three';

export interface InteractionCallbacks {
  onHover: (technologyId: string | null) => void;
  onSelect: (technologyId: string | null) => void;
  onPointerMove: (x: number, y: number) => void;
  onInteractionStart?: () => void;
}

const TAP_MOVE_TOLERANCE = 9;
const TAP_TIME_TOLERANCE = 650;

export class TechnologyInteraction {
  enabled = true;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2(-4, -4);
  private readonly callbacks: InteractionCallbacks;
  private readonly element: HTMLElement;
  private readonly camera: THREE.Camera;
  private readonly getTargets: () => THREE.Object3D[];

  private hoverDirty = false;
  private hoveredId: string | null = null;
  private pointerDownAt = { x: 0, y: 0, time: 0 };
  private pointerMoved = false;
  private pointerInside = false;

  constructor(
    element: HTMLElement,
    camera: THREE.Camera,
    getTargets: () => THREE.Object3D[],
    callbacks: InteractionCallbacks
  ) {
    this.element = element;
    this.camera = camera;
    this.getTargets = getTargets;
    this.callbacks = callbacks;

    element.style.cursor = 'grab';
    element.addEventListener('pointermove', this.handlePointerMove);
    element.addEventListener('pointerdown', this.handlePointerDown);
    element.addEventListener('pointerup', this.handlePointerUp);
    element.addEventListener('pointerleave', this.handlePointerLeave);
    element.addEventListener('pointercancel', this.handlePointerLeave);
  }

  private updatePointer(event: PointerEvent): void {
    const rect = this.element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);

    this.pointer.set(x, y);
    this.pointerInside = true;
    this.callbacks.onPointerMove(x, y);
  }

  private handlePointerMove = (event: PointerEvent): void => {
    if (!this.enabled) return;
    this.updatePointer(event);
    this.hoverDirty = true;

    if (this.pointerDownAt.time !== 0) {
      const dx = event.clientX - this.pointerDownAt.x;
      const dy = event.clientY - this.pointerDownAt.y;
      if (Math.hypot(dx, dy) > TAP_MOVE_TOLERANCE) {
        this.pointerMoved = true;
      }
    }
  };

  private handlePointerDown = (event: PointerEvent): void => {
    if (!this.enabled) return;
    this.pointerDownAt = { x: event.clientX, y: event.clientY, time: performance.now() };
    this.pointerMoved = false;
    this.callbacks.onInteractionStart?.();
  };

  private handlePointerUp = (event: PointerEvent): void => {
    if (!this.enabled) return;

    const elapsed = performance.now() - this.pointerDownAt.time;
    const isTap = !this.pointerMoved && elapsed < TAP_TIME_TOLERANCE && this.pointerDownAt.time !== 0;

    if (isTap) {
      this.updatePointer(event);
      this.callbacks.onSelect(this.pick());
    }

    this.pointerDownAt.time = 0;
  };

  private handlePointerLeave = (): void => {
    this.pointerInside = false;
    this.hoverDirty = false;
    this.pointerDownAt.time = 0;
    this.pointer.set(-4, -4);
    this.setHovered(null);
  };

  private pick(): string | null {
    const targets = this.getTargets();
    if (targets.length === 0) return null;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersections = this.raycaster.intersectObjects(targets, false);
    const first = intersections[0];
    if (!first) return null;
    return (first.object.userData.technologyId as string | undefined) ?? null;
  }

  private setHovered(id: string | null): void {
    if (this.hoveredId === id) return;
    this.hoveredId = id;
    this.element.style.cursor = id ? 'pointer' : 'grab';
    this.callbacks.onHover(id);
  }

  update(): void {
    if (!this.enabled) return;
    if (!this.hoverDirty || !this.pointerInside) return;

    this.hoverDirty = false;
    this.setHovered(this.pick());
  }

  reset(): void {
    this.setHovered(null);
  }

  dispose(): void {
    this.element.removeEventListener('pointermove', this.handlePointerMove);
    this.element.removeEventListener('pointerdown', this.handlePointerDown);
    this.element.removeEventListener('pointerup', this.handlePointerUp);
    this.element.removeEventListener('pointerleave', this.handlePointerLeave);
    this.element.removeEventListener('pointercancel', this.handlePointerLeave);
    this.element.style.cursor = '';
  }
}