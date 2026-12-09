import { useCallback, useEffect, useRef, useState } from 'react';

interface UseAutoCarouselOptions {
  /** Auto-scroll speed in pixels per second. */
  speedPxPerSec?: number;
  /** Whether the track renders a duplicated second copy for seamless infinite looping. */
  loop?: boolean;
  /** Enable or disable auto-scroll (e.g. when too few items overflow). */
  enabled?: boolean;
}

/**
 * Provides continuous requestAnimationFrame auto-scrolling with seamless looping,
 * plus mouse-drag swiping, touch swiping, wheel pause, and arrow-button navigation.
 */
export function useAutoCarousel({
  speedPxPerSec = 36,
  loop = true,
  enabled = true,
}: UseAutoCarouselOptions = {}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isHoveredRef = useRef(false);
  const isTouchingRef = useRef(false);
  const pauseUntilRef = useRef(0);
  const carryRef = useRef(0);

  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number | null;
    startX: number;
    startScrollLeft: number;
  }>({
    active: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startScrollLeft: 0,
  });

  const blockNextClickRef = useRef(false);

  const pauseFor = useCallback((ms: number) => {
    pauseUntilRef.current = Math.max(pauseUntilRef.current, performance.now() + ms);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const el = trackRef.current;
      const isPaused =
        isHoveredRef.current ||
        isTouchingRef.current ||
        dragStateRef.current.active ||
        now < pauseUntilRef.current;

      if (el && !isPaused && el.scrollWidth > el.clientWidth + 2) {
        carryRef.current += speedPxPerSec * dt;
        const delta = Math.trunc(carryRef.current);
        if (delta >= 1) {
          carryRef.current -= delta;
          el.scrollLeft += delta;

          if (loop) {
            const halfWidth = el.scrollWidth / 2;
            if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
              el.scrollLeft -= halfWidth;
            }
          } else if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 1) {
            el.scrollLeft = 0;
          }
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [enabled, loop, speedPxPerSec]);

  const scrollByDirection = useCallback(
    (direction: 'left' | 'right') => {
      const el = trackRef.current;
      if (!el) return;

      pauseFor(1400);
      carryRef.current = 0;

      const step = Math.min(el.clientWidth * 0.85, 520);
      if (loop) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          if (direction === 'left' && el.scrollLeft < 24) {
            el.scrollLeft += halfWidth;
          } else if (direction === 'right' && el.scrollLeft >= halfWidth) {
            el.scrollLeft -= halfWidth;
          }
        }
      }

      el.scrollBy({
        left: direction === 'right' ? step : -step,
        behavior: 'smooth',
      });
    },
    [loop, pauseFor]
  );

  const resetScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    carryRef.current = 0;
    el.scrollTo({ left: 0, behavior: 'smooth' });
  }, []);

  const onMouseEnter = useCallback(() => {
    isHoveredRef.current = true;
  }, []);

  const onMouseLeave = useCallback(() => {
    isHoveredRef.current = false;
    if (dragStateRef.current.active) {
      dragStateRef.current.active = false;
      dragStateRef.current.pointerId = null;
      setIsDragging(false);
    }
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;

    dragStateRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    blockNextClickRef.current = false;
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const state = dragStateRef.current;
      if (!state.active || e.pointerType !== 'mouse') return;
      const el = trackRef.current;
      if (!el) return;

      const dx = e.clientX - state.startX;
      if (!state.moved && Math.abs(dx) > 5) {
        state.moved = true;
        blockNextClickRef.current = true;
        setIsDragging(true);
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // ignore if pointer capture is unavailable
        }
      }

      if (state.moved) {
        let nextLeft = state.startScrollLeft - dx;
        if (loop) {
          const halfWidth = el.scrollWidth / 2;
          if (halfWidth > 0) {
            if (nextLeft < 0) {
              nextLeft += halfWidth;
              state.startScrollLeft += halfWidth;
            } else if (nextLeft >= halfWidth) {
              nextLeft -= halfWidth;
              state.startScrollLeft -= halfWidth;
            }
          }
        }
        el.scrollLeft = nextLeft;
      }
    },
    [loop]
  );

  const finishDrag = useCallback(() => {
      const state = dragStateRef.current;
      if (!state.active) return;
      const el = trackRef.current;
      if (el && state.pointerId !== null) {
        try {
          if (el.hasPointerCapture(state.pointerId)) {
            el.releasePointerCapture(state.pointerId);
          }
        } catch {
          // ignore
        }
      }
      if (state.moved) {
        pauseFor(1400);
      }
      state.active = false;
      state.pointerId = null;
      setIsDragging(false);
    },
    [pauseFor]
  );

  const onTouchStart = useCallback(() => {
    isTouchingRef.current = true;
  }, []);

  const onTouchEnd = useCallback(() => {
    isTouchingRef.current = false;
    pauseFor(1600);
  }, [pauseFor]);

  const onWheel = useCallback(() => {
    pauseFor(1400);
  }, [pauseFor]);

  const onClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (blockNextClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      blockNextClickRef.current = false;
    }
  }, []);

  const onDragStart = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }, []);

  return {
    trackRef,
    isDragging,
    scrollByDirection,
    resetScroll,
    trackProps: {
      onMouseEnter,
      onMouseLeave,
      onPointerDown,
      onPointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
      onTouchStart,
      onTouchEnd,
      onWheel,
      onClickCapture,
      onDragStart,
    },
  };
}
