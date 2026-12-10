"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Runtime } from "./runtime";

let runtime: Promise<Runtime> | null = null;
/** GSAP and Lenis, fetched once, on first need (always after load: see useAfterLoad). */
export function loadRuntime(): Promise<Runtime> {
  return (runtime ??= import("./runtime"));
}

/** True once the page has loaded and the browser is idle: below-the-fold scroll scenes set up then,
 *  so their measuring stays out of the first, blocking moments of the visit. */
export function useAfterLoad(order = 0) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let id = 0;
    const hasIdle = typeof window.requestIdleCallback === "function"; // Safari has none
    const idle = (cb: () => void) => (hasIdle ? window.requestIdleCallback(cb, { timeout: 2500 }) : window.setTimeout(cb, 300));
    // sections wake one after another, each in its own task, rather than all in one long one
    let t = 0;
    const go = () => (id = idle(() => (t = window.setTimeout(() => setOk(true), order * 160))));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      window.clearTimeout(t);
      if (hasIdle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [order]);
  return ok;
}

/**
 * A section's scroll scene, attached to markup the server already rendered. It runs once the page
 * has loaded and the browser is idle (see useAfterLoad), inside a GSAP context scoped to the
 * section, and everything it creates is reverted on unmount.
 */
export function useScene(id: string, order: number, setup: (root: HTMLElement, rt: Runtime) => void | (() => void)) {
  const live = useAfterLoad(order);
  const run = useRef(setup);
  useEffect(() => {
    run.current = setup;
  });
  useEffect(() => {
    if (!live) return;
    const root = document.getElementById(id);
    if (!root) return;
    let undo: void | (() => void);
    let ctx: gsap.Context | null = null;
    let gone = false;
    loadRuntime().then((rt) => {
      if (gone) return;
      ctx = rt.gsap.context(() => {
        undo = run.current(root, rt);
      }, root);
    });
    return () => {
      gone = true;
      if (typeof undo === "function") undo();
      ctx?.revert();
    };
  }, [live, id]);
}

/** Section headings rise line by line from behind a mask as they scroll in. */
export function riseHeadings(root: HTMLElement, { gsap, SplitText }: Runtime) {
  root.querySelectorAll<HTMLElement>("[data-rise-lines]").forEach((el) =>
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 82%" } }),
    }),
  );
}

export { useReduced } from "@/lib/hooks";
import { useReduced } from "@/lib/hooks";

/**
 * Inertial scrolling, driven by GSAP's ticker so scrubbed animations and the scroll share one clock.
 * It starts once the page is idle; until then the browser's own scrolling serves, which nobody notices
 * in the first second of a visit.
 */
type LenisLike = { stop(): void; start(): void; scrollTo(target: HTMLElement | number, opts?: { offset?: number; immediate?: boolean }): void };
let current: LenisLike | null = null;
/** The running Lenis instance, or null before the page is idle, with reduced motion, or once torn down. */
export const getLenis = () => current;

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReduced();
  const live = useAfterLoad(0);
  useEffect(() => {
    if (reduced || !live) return;
    let stop = () => {};
    let gone = false;
    loadRuntime().then(({ gsap, ScrollTrigger, Lenis }) => {
      if (gone) return;
      const lenis = new Lenis({ autoRaf: false, lerp: 0.085, anchors: true, wheelMultiplier: 0.9 });
      current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const update = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(update);
      gsap.ticker.lagSmoothing(0);
      stop = () => {
        current = null;
        gsap.ticker.remove(update);
        lenis.destroy();
      };
    });
    return () => {
      gone = true;
      stop();
    };
  }, [reduced, live]);
  return <>{children}</>;
}

/** A yellow follower; over anything marked data-cursor it grows and names the action. */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const live = useAfterLoad(0);
  useEffect(() => {
    const node = el.current;
    if (!node || !live || !window.matchMedia("(pointer: fine)").matches) return;
    let x: ((v: number) => void) | null = null;
    let y: ((v: number) => void) | null = null;
    loadRuntime().then(({ gsap }) => {
      x = gsap.quickTo(node, "x", { duration: 0.45, ease: "power3" });
      y = gsap.quickTo(node, "y", { duration: 0.45, ease: "power3" });
    });
    const move = (e: PointerEvent) => {
      x?.(e.clientX);
      y?.(e.clientY);
      const t = (e.target as Element | null)?.closest?.("[data-cursor]");
      node.classList.toggle("is-big", !!t);
      setLabel(t?.getAttribute("data-cursor") ?? "");
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [live]);
  return (
    <div ref={el} className="l-cursor" aria-hidden>
      <div className="l-cursor-ring">
        <span className="l-cursor-label">{label}</span>
      </div>
    </div>
  );
}

/** Pulls its child toward the pointer and springs back on leave. */
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node || !window.matchMedia("(pointer: fine)").matches) return;
    // the runtime is fetched the first time a pointer comes near, not with the page
    let x: ((v: number) => void) | null = null;
    let y: ((v: number) => void) | null = null;
    const move = (e: PointerEvent) => {
      if (!x) {
        loadRuntime().then(({ gsap }) => {
          x ??= gsap.quickTo(node, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
          y ??= gsap.quickTo(node, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        });
        return;
      }
      const r = node.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * strength);
      y?.((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      x?.(0);
      y?.(0);
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return (
    <span ref={el} className="inline-block will-change-transform">
      {children}
    </span>
  );
}
