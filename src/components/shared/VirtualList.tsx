import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface VirtualListProps<T> {
  items: readonly T[];
  rowHeight: number;
  height: number;
  width?: number | string;
  buffer?: number;
  className?: string;
  overscanClassName?: string;
  getKey: (item: T, index: number) => string;
  renderRow: (item: T, index: number) => React.ReactNode;
  onVisibleRangeChange?: (start: number, end: number) => void;
}

interface VisibleRange {
  startIndex: number;
  endIndex: number;
}

const DEFAULT_BUFFER = 5;

const calculateRange = (
  scrollTop: number,
  itemCount: number,
  rowHeight: number,
  viewportHeight: number,
  buffer: number,
): VisibleRange => {
  if (itemCount === 0) {
    return { startIndex: 0, endIndex: -1 };
  }

  const safeScrollTop = Math.max(scrollTop, 0);
  const start = Math.floor(safeScrollTop / rowHeight);
  const visibleCount = Math.ceil(viewportHeight / rowHeight);

  const startIndex = Math.max(start - buffer, 0);
  const endIndex = Math.min(start + visibleCount + buffer - 1, itemCount - 1);

  return { startIndex, endIndex };
};

export function VirtualList<T>({
  items,
  rowHeight,
  height,
  width = "100%",
  buffer = DEFAULT_BUFFER,
  className,
  overscanClassName,
  getKey,
  renderRow,
  onVisibleRangeChange,
}: VirtualListProps<T>): JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const latestScrollTopRef = useRef(0);

  const [range, setRange] = useState<VisibleRange>(() =>
    calculateRange(0, items.length, rowHeight, height, buffer),
  );

  useEffect(() => {
    const next = calculateRange(latestScrollTopRef.current, items.length, rowHeight, height, buffer);
    setRange((prev) => {
      if (prev.startIndex === next.startIndex && prev.endIndex === next.endIndex) {
        return prev;
      }
      return next;
    });
  }, [items.length, rowHeight, height, buffer]);

  useEffect(() => {
    if (!onVisibleRangeChange) {
      return;
    }
    onVisibleRangeChange(range.startIndex, range.endIndex);
  }, [onVisibleRangeChange, range.endIndex, range.startIndex]);

  const flushScroll = useCallback(() => {
    frameRef.current = null;
    setRange((prev) => {
      const next = calculateRange(
        latestScrollTopRef.current,
        items.length,
        rowHeight,
        height,
        buffer,
      );

      if (prev.startIndex === next.startIndex && prev.endIndex === next.endIndex) {
        return prev;
      }
      return next;
    });
  }, [buffer, height, items.length, rowHeight]);

  const onScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      latestScrollTopRef.current = event.currentTarget.scrollTop;
      if (frameRef.current !== null) {
        return;
      }
      frameRef.current = window.requestAnimationFrame(flushScroll);
    },
    [flushScroll],
  );

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const totalHeight = items.length * rowHeight;
  const hasVisibleRows = range.endIndex >= range.startIndex;

  const topSpacerHeight = hasVisibleRows ? range.startIndex * rowHeight : 0;
  const visibleCount = hasVisibleRows ? range.endIndex - range.startIndex + 1 : 0;
  const visibleHeight = visibleCount * rowHeight;
  const bottomSpacerHeight = Math.max(totalHeight - topSpacerHeight - visibleHeight, 0);

  const visibleItems = useMemo(() => {
    if (!hasVisibleRows) {
      return [] as Array<{ item: T; index: number }>;
    }

    const slice = items.slice(range.startIndex, range.endIndex + 1);
    return slice.map((item, idx) => ({ item, index: range.startIndex + idx }));
  }, [hasVisibleRows, items, range.endIndex, range.startIndex]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        height,
        width,
        overflowY: "auto",
        overflowAnchor: "none",
        WebkitOverflowScrolling: "touch",
      }}
      onScroll={onScroll}
    >
      <div
        className={overscanClassName}
        style={{
          height: totalHeight,
          position: "relative",
        }}
      >
        {topSpacerHeight > 0 ? <div style={{ height: topSpacerHeight }} aria-hidden="true" /> : null}

        {visibleItems.map(({ item, index }) => (
          <div
            key={getKey(item, index)}
            style={{
              height: rowHeight,
              minHeight: rowHeight,
              maxHeight: rowHeight,
            }}
          >
            {renderRow(item, index)}
          </div>
        ))}

        {bottomSpacerHeight > 0 ? (
          <div style={{ height: bottomSpacerHeight }} aria-hidden="true" />
        ) : null}
      </div>
    </div>
  );
}

export default VirtualList;
