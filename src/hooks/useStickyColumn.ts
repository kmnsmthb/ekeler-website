import { useEffect, useRef, useState } from 'react';
import type React from 'react';

const DESKTOP = '(min-width: 1024px)';

/**
 * Keeps a column's image in view while the other column scrolls past (desktop only).
 * Uses the browser's own position: sticky, so nothing runs while scrolling; the height
 * is only worked out again when the window is resized.
 */
export function useStickyColumn(topOffset: number, bottomGap: number) {
  const containerRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);

  const compute = (): React.CSSProperties => {
    if (typeof window === 'undefined' || !window.matchMedia(DESKTOP).matches) return {};
    return {
      position: 'sticky',
      top: topOffset,
      height: Math.max(200, window.innerHeight - topOffset - bottomGap),
    };
  };

  const [style, setStyle] = useState<React.CSSProperties>(compute);

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setStyle(compute()));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topOffset, bottomGap]);

  return { containerRef, columnRef, style };
}
