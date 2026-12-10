"use client";

import { useEffect } from "react";

/**
 * The footer wordmark on touch screens, where there is no hover: a finger pressing or sliding along
 * the name presses each letter it crosses, and while the name is on screen a wave runs through it
 * every few seconds. Nothing at all with reduced motion.
 */
export function FootNameTouch() {
  useEffect(() => {
    const name = document.getElementById("foot-name");
    if (!name || !window.matchMedia("(hover: none)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = [...name.children] as HTMLElement[];
    const timers = new Map<HTMLElement, number>();
    const press = (el: HTMLElement, hold = 260) => {
      el.classList.add("is-down");
      window.clearTimeout(timers.get(el));
      timers.set(el, window.setTimeout(() => el.classList.remove("is-down"), hold));
    };

    // the finger: letters are found by position, so a slide across the name presses each in turn.
    // A touch also holds the waves back for a moment, so they don't run over the finger.
    let quietUntil = 0;
    const at = (e: PointerEvent) => {
      quietUntil = performance.now() + 2500;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (el && el.parentElement === name) press(el as HTMLElement);
    };
    name.addEventListener("pointerdown", at);
    name.addEventListener("pointermove", at);

    // the waves: one runs left to right, then another a few seconds later, for as long as the name is
    // on screen and the tab is visible
    const wave: number[] = [];
    let loop = 0;
    let visible = false;
    const run = () => {
      if (performance.now() >= quietUntil && document.visibilityState === "visible") {
        letters.forEach((el, i) => wave.push(window.setTimeout(() => press(el, 220), i * 70)));
      }
      loop = window.setTimeout(run, letters.length * 70 + 1800);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting === visible) return;
        visible = e.isIntersecting;
        window.clearTimeout(loop);
        if (visible) loop = window.setTimeout(run, 250);
      },
      { threshold: 0.6 },
    );
    io.observe(name);

    return () => {
      io.disconnect();
      name.removeEventListener("pointerdown", at);
      name.removeEventListener("pointermove", at);
      window.clearTimeout(loop);
      wave.forEach(window.clearTimeout);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);
  return null;
}
