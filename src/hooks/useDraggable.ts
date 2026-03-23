import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { dndManager, type DragPayload } from "./dnd/dndManager";

interface UseDraggableParams<T = unknown> {
  id: string;
  type: string;
  data: T;
  disabled?: boolean;
  snapBackDurationMs?: number;
}

interface DragPreview {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface UseDraggableResult {
  setNodeRef: RefCallback<HTMLElement>;
  isDragging: boolean;
  isSnapBackAnimating: boolean;
  placeholderStyle: CSSProperties | null;
  previewStyle: CSSProperties | null;
  draggableProps: {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
  };
  dragHandleStyle: CSSProperties;
}

const DEFAULT_SNAPBACK_MS = 180;

export const useDraggable = <T,>({
  id,
  type,
  data,
  disabled = false,
  snapBackDurationMs = DEFAULT_SNAPBACK_MS,
}: UseDraggableParams<T>): UseDraggableResult => {
  const nodeRef = useRef<HTMLElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const frameRef = useRef<number | null>(null);
  const pendingPointerRef = useRef<{ x: number; y: number } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isSnapBackAnimating, setIsSnapBackAnimating] = useState(false);
  const [preview, setPreview] = useState<DragPreview | null>(null);
  const [placeholderStyle, setPlaceholderStyle] = useState<CSSProperties | null>(null);

  const cleanupMoveHandlers = (): void => {
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerCancel);
  };

  const flushPreview = (): void => {
    frameRef.current = null;
    const pointer = pendingPointerRef.current;
    if (!pointer || !draggingRef.current) {
      return;
    }

    const nextX = pointer.x - dragOffsetRef.current.x;
    const nextY = pointer.y - dragOffsetRef.current.y;

    setPreview((current) => {
      if (!current) {
        return current;
      }
      if (current.x === nextX && current.y === nextY) {
        return current;
      }
      return {
        ...current,
        x: nextX,
        y: nextY,
      };
    });
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!draggingRef.current || pointerIdRef.current !== event.pointerId) {
      return;
    }

    pendingPointerRef.current = { x: event.clientX, y: event.clientY };
    dndManager.updatePointer({ x: event.clientX, y: event.clientY });

    if (frameRef.current === null) {
      frameRef.current = window.requestAnimationFrame(flushPreview);
    }
  };

  const animateSnapBack = (toRect: DOMRect): void => {
    setIsSnapBackAnimating(true);
    setPreview((current) => {
      if (!current) {
        return current;
      }
      return {
        ...current,
        x: toRect.left,
        y: toRect.top,
      };
    });

    window.setTimeout(() => {
      setIsSnapBackAnimating(false);
      setPreview(null);
      setPlaceholderStyle(null);
    }, snapBackDurationMs);
  };

  const resetDrag = (): void => {
    draggingRef.current = false;
    setIsDragging(false);
    pointerIdRef.current = null;
    pendingPointerRef.current = null;

    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    cleanupMoveHandlers();
  };

  const onPointerUp = (event: PointerEvent): void => {
    if (!draggingRef.current || pointerIdRef.current !== event.pointerId) {
      return;
    }

    const host = nodeRef.current;
    const finalRect = host?.getBoundingClientRect();
    const { dropped } = dndManager.end();

    resetDrag();

    if (!dropped && finalRect) {
      animateSnapBack(finalRect);
      return;
    }

    setPreview(null);
    setPlaceholderStyle(null);
  };

  const onPointerCancel = (): void => {
    if (!draggingRef.current) {
      return;
    }

    dndManager.cancel();
    resetDrag();
    setPreview(null);
    setPlaceholderStyle(null);
  };

  useEffect(() => {
    return () => {
      cleanupMoveHandlers();
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>): void => {
    if (disabled || event.button !== 0) {
      return;
    }

    const node = nodeRef.current;
    if (!node) {
      return;
    }

    const rect = node.getBoundingClientRect();
    pointerIdRef.current = event.pointerId;
    draggingRef.current = true;
    setIsDragging(true);

    dragOffsetRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    setPlaceholderStyle({
      width: rect.width,
      height: rect.height,
      borderRadius: 8,
    });

    setPreview({
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
    });

    const payload: DragPayload<T> = {
      draggableId: id,
      type,
      data,
    };

    dndManager.start({
      payload,
      originRect: rect,
      pointerOffset: dragOffsetRef.current,
      pointer: { x: event.clientX, y: event.clientY },
    });

    event.currentTarget.setPointerCapture(event.pointerId);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerCancel, { passive: true });
  };

  const previewStyle = useMemo<CSSProperties | null>(() => {
    if (!preview) {
      return null;
    }

    return {
      position: "fixed",
      left: preview.x,
      top: preview.y,
      width: preview.width,
      height: preview.height,
      opacity: 0.9,
      zIndex: 50,
      pointerEvents: "none",
      boxShadow: "0 12px 30px rgba(0, 0, 0, 0.18)",
      transition: isSnapBackAnimating ? `left ${snapBackDurationMs}ms ease, top ${snapBackDurationMs}ms ease` : undefined,
    };
  }, [isSnapBackAnimating, preview, snapBackDurationMs]);

  const setNodeRef: RefCallback<HTMLElement> = (node) => {
    nodeRef.current = node;
  };

  return {
    setNodeRef,
    isDragging,
    isSnapBackAnimating,
    placeholderStyle,
    previewStyle,
    draggableProps: {
      onPointerDown,
    },
    dragHandleStyle: {
      touchAction: "none",
    },
  };
};

export default useDraggable;
