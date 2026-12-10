"use client";

import { useEffect, useRef } from "react";
import { useLoopGate } from "@/lib/hooks";
import { useGL } from "@/lib/gl/useGL";
import type { MembraneHandle } from "@/lib/gl/membrane";
import { loadRuntime, useAfterLoad, useReduced } from "./motion";

/**
 * The hero's background: a blueprint grid that behaves like a sprung membrane. The same grid is drawn
 * in CSS from the first paint (and stays, still, without WebGL or with reduced motion); the shader
 * draws it line for line in its place once the page is idle, so the hand-over is invisible.
 */
export function HeroGrid() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();
  const running = useLoopGate(canvas, "0px");
  const settled = useAfterLoad(0);
  const { handle, ready } = useGL<MembraneHandle>(
    canvas,
    async (c, first) => (await import("@/lib/gl/membrane")).mountMembrane(c, first),
    !reduced && settled,
    running,
  );

  // the pointer is read on the whole hero, so the grid answers under the words too
  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero || !ready) return;
    const at = (e: PointerEvent) => {
      const r = canvas.current!.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const onControl = (e: Event) => (e.target as Element | null)?.closest("a, button");
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const [x, y] = at(e);
      handle.current?.move(x, y, true);
    };
    const down = (e: PointerEvent) => {
      if (onControl(e)) return;
      const [x, y] = at(e);
      handle.current?.press(x, y, true, e.pointerType !== "mouse");
    };
    const up = (e: PointerEvent) => {
      if (onControl(e)) return;
      const [x, y] = at(e);
      handle.current?.press(x, y, false);
      if (e.pointerType !== "mouse") handle.current?.leave();
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") handle.current?.leave();
    };
    const cancel = () => handle.current?.leave(); // a touch that turned into a scroll
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerdown", down);
    hero.addEventListener("pointerup", up);
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("pointercancel", cancel);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerdown", down);
      hero.removeEventListener("pointerup", up);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("pointercancel", cancel);
    };
  }, [ready, handle]);

  // Touch screens have no hover, so the grid would sit still until tapped. There, an unseen finger
  // drifts across it on a slow figure-of-eight, pressing a soft dent, and every few seconds lets a
  // ripple go. A real touch takes over at once; the drift returns a few seconds after the last one.
  // Runs only while the hero is on screen, the tab is visible and motion is allowed.
  useEffect(() => {
    const hero = document.getElementById("top");
    const c = canvas.current;
    if (!hero || !c || !ready || !running || !window.matchMedia("(hover: none)").matches) return;
    const grid = handle.current;
    if (!grid) return;
    let raf = 0;
    let quietUntil = 0;
    let nextDrop = performance.now() + 1800;
    const t0 = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now < quietUntil) return;
      const { width: w, height: h } = c.getBoundingClientRect();
      const t = (now - t0) / 1000;
      const x = w * (0.5 + 0.34 * Math.sin(t * 0.37));
      const y = h * (0.42 + 0.22 * Math.sin(t * 0.74 + 1.1));
      grid.move(x, y, true);
      if (now > nextDrop) {
        grid.press(w * (0.15 + Math.random() * 0.7), h * (0.2 + Math.random() * 0.5), false);
        nextDrop = now + 2600 + Math.random() * 1600;
      }
    };
    const touched = () => {
      quietUntil = performance.now() + 4000;
      nextDrop = quietUntil + 1200;
    };
    hero.addEventListener("pointerdown", touched);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointerdown", touched);
      grid.leave();
    };
  }, [ready, running, handle]);

  // as the hero scrolls away, the words drift up a little faster than the page
  useEffect(() => {
    if (reduced || !settled) return;
    const hero = document.getElementById("top");
    let lift: gsap.core.Tween | null = null;
    let gone = false;
    loadRuntime().then(({ gsap }) => {
      if (gone) return;
      lift = gsap.to(hero?.querySelector("[data-lift]") ?? [], {
        yPercent: -18,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => {
      gone = true;
      lift?.scrollTrigger?.kill();
      lift?.revert();
    };
  }, [reduced, settled]);

  return (
    <div aria-hidden className="l-grid-wrap absolute inset-0 -z-10">
      <div className={`l-grid absolute inset-0 ${ready ? "opacity-0" : ""}`} />
      <canvas
        ref={canvas}
        className={`absolute inset-0 h-full w-full ${ready ? "" : "opacity-0"}`}
      />
    </div>
  );
}
