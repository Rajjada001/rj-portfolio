"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

const RM = "(prefers-reduced-motion: reduce)";
const subscribeRM = (cb: () => void) => {
  const m = window.matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** True when the visitor asks for less motion; follows the setting live. No library needed. */
export function useReduced() {
  return useSyncExternalStore(subscribeRM, () => window.matchMedia(RM).matches, () => false);
}
import { shouldRun } from "./gate";

/** True while the element is (nearly) on screen, the tab is visible and motion is allowed. */
export function useLoopGate(ref: RefObject<Element | null>, margin = "120px"): boolean {
  const reduced = useReduced();
  const [inView, setInView] = useState(false);
  const [docVisible, setDocVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    const onVis = () => setDocVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [ref, margin]);

  return shouldRun(inView, docVisible, reduced);
}

export type DrawFn = (ctx: CanvasRenderingContext2D, dt: number, w: number, h: number) => void;

/**
 * Sizes a canvas to its box (devicePixelRatio aware, capped at 2) and runs `draw` every frame while `active`.
 * When inactive, the loop is cancelled; `draw` is still called once so a static frame is shown.
 */
export function useCanvasLoop(canvasRef: RefObject<HTMLCanvasElement | null>, draw: DrawFn, active: boolean) {
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (!active) drawRef.current(ctx, 0, w, h);
    });
    ro.observe(canvas);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      drawRef.current(ctx, dt, w, h);
      raf = requestAnimationFrame(tick);
    };
    if (active) raf = requestAnimationFrame(tick);
    else drawRef.current(ctx, 0, w, h);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [canvasRef, active]);
}

/**
 * False until the visitor first interacts (pointer, touch, scroll, key) or `fallbackMs` passes
 * (pass 0 to wait for interaction only).
 * Keeps first-screen animation loops off the main thread while the page loads.
 */
export function useWarmStart(fallbackMs = 6000): boolean {
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    const events = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
    const go = () => setWarm(true);
    const id = fallbackMs > 0 ? window.setTimeout(go, fallbackMs) : 0;
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    return () => {
      window.clearTimeout(id);
      events.forEach((e) => window.removeEventListener(e, go));
    };
  }, [fallbackMs]);
  return warm;
}
