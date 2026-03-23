import { RefCallback, useEffect, useMemo, useRef, useState } from "react";
import { dndManager, type DragPayload } from "./dnd/dndManager";

interface UseDroppableParams<T = unknown> {
  id: string;
  type: string;
  disabled?: boolean;
  onDrop: (payload: DragPayload<T>) => void;
}

interface UseDroppableResult {
  setNodeRef: RefCallback<HTMLElement>;
  isOver: boolean;
  isActiveDrag: boolean;
}

export const useDroppable = <T,>({
  id,
  type,
  disabled = false,
  onDrop,
}: UseDroppableParams<T>): UseDroppableResult => {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [isOver, setIsOver] = useState(false);
  const [isActiveDrag, setIsActiveDrag] = useState(false);
  const onDropRef = useRef(onDrop);

  useEffect(() => {
    onDropRef.current = onDrop;
  }, [onDrop]);

  useEffect(() => {
    const unsubscribe = dndManager.subscribe((session) => {
      setIsActiveDrag(session?.payload.type === type);
      if (!session) {
        setIsOver(false);
      }
    });

    return unsubscribe;
  }, [type]);

  useEffect(() => {
    if (!node || disabled) {
      setIsOver(false);
      return;
    }

    const unregister = dndManager.registerDropZone({
      id,
      type,
      element: node,
      onDrop: (payload) => onDropRef.current(payload as DragPayload<T>),
      onHoverChange: setIsOver,
    });

    return unregister;
  }, [disabled, id, node, type]);

  const setNodeRef: RefCallback<HTMLElement> = useMemo(() => {
    return (nextNode) => {
      setNode(nextNode);
    };
  }, []);

  return {
    setNodeRef,
    isOver,
    isActiveDrag,
  };
};

export default useDroppable;
