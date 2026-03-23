type DragType = string;

export interface DragPayload<T = unknown> {
  draggableId: string;
  type: DragType;
  data: T;
}

export interface DragPoint {
  x: number;
  y: number;
}

export interface DragSession<T = unknown> {
  payload: DragPayload<T>;
  originRect: DOMRect;
  pointerOffset: DragPoint;
  pointer: DragPoint;
}

export interface DropZoneRegistration<T = unknown> {
  id: string;
  type: DragType;
  element: HTMLElement;
  onDrop: (payload: DragPayload<T>) => void;
  onHoverChange?: (isOver: boolean) => void;
}

type Listener = (session: DragSession | null) => void;

class DndManager {
  private dragSession: DragSession | null = null;

  private dropZones = new Map<string, DropZoneRegistration>();

  private listeners = new Set<Listener>();

  private hoveredDropZoneId: string | null = null;

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.dragSession);
    return () => {
      this.listeners.delete(listener);
    };
  }

  registerDropZone(registration: DropZoneRegistration): () => void {
    this.dropZones.set(registration.id, registration);

    return () => {
      const active = this.dropZones.get(registration.id);
      if (active?.onHoverChange && this.hoveredDropZoneId === registration.id) {
        active.onHoverChange(false);
      }
      this.dropZones.delete(registration.id);
    };
  }

  start(session: DragSession): void {
    this.dragSession = session;
    this.broadcast();
  }

  updatePointer(pointer: DragPoint): void {
    if (!this.dragSession) {
      return;
    }

    this.dragSession = {
      ...this.dragSession,
      pointer,
    };

    this.resolveHoveredDropZone(pointer);
    this.broadcast();
  }

  end(): { dropped: boolean; targetId: string | null } {
    const session = this.dragSession;
    const targetId = this.hoveredDropZoneId;

    let dropped = false;
    if (session && targetId) {
      const zone = this.dropZones.get(targetId);
      if (zone && zone.type === session.payload.type) {
        zone.onDrop(session.payload);
        dropped = true;
      }
    }

    this.clearHoverState();
    this.dragSession = null;
    this.broadcast();

    return { dropped, targetId };
  }

  cancel(): void {
    this.clearHoverState();
    this.dragSession = null;
    this.broadcast();
  }

  private resolveHoveredDropZone(pointer: DragPoint): void {
    const next = this.findDropZoneAtPoint(pointer);
    const nextId = next?.id ?? null;

    if (nextId === this.hoveredDropZoneId) {
      return;
    }

    const prevId = this.hoveredDropZoneId;
    this.hoveredDropZoneId = nextId;

    if (prevId) {
      this.dropZones.get(prevId)?.onHoverChange?.(false);
    }
    if (nextId) {
      this.dropZones.get(nextId)?.onHoverChange?.(true);
    }
  }

  private findDropZoneAtPoint(pointer: DragPoint): DropZoneRegistration | null {
    if (!this.dragSession) {
      return null;
    }

    for (const zone of this.dropZones.values()) {
      if (zone.type !== this.dragSession.payload.type) {
        continue;
      }
      const rect = zone.element.getBoundingClientRect();
      const inside =
        pointer.x >= rect.left &&
        pointer.x <= rect.right &&
        pointer.y >= rect.top &&
        pointer.y <= rect.bottom;
      if (inside) {
        return zone;
      }
    }

    return null;
  }

  private clearHoverState(): void {
    if (!this.hoveredDropZoneId) {
      return;
    }
    this.dropZones.get(this.hoveredDropZoneId)?.onHoverChange?.(false);
    this.hoveredDropZoneId = null;
  }

  private broadcast(): void {
    for (const listener of this.listeners) {
      listener(this.dragSession);
    }
  }
}

export const dndManager = new DndManager();
