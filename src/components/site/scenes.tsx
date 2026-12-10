"use client";

import { riseHeadings, useScene } from "./motion";
import type { Runtime } from "./runtime";

// Each section's scroll scene. The sections themselves are server-rendered; these render nothing and
// attach motion to that markup once the page has loaded and the browser is idle, one section per task.

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

function countUp(panel: Element, { gsap }: Runtime) {
  panel.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const to = Number(el.dataset.count);
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.8, ease: "power3.out", onUpdate: () => (el.textContent = fmt(o.v)) });
  });
}

/** Experience: on desktop the roles slide past while the section is pinned; on phones they stack. */
export function ExperienceScene() {
  useScene("experience", 1, (root, rt) => {
    const { gsap, ScrollTrigger } = rt;
    const pin = root.querySelector<HTMLElement>("[data-pin]")!;
    const track = root.querySelector<HTMLElement>("[data-track]")!;
    const fill = root.querySelector<HTMLElement>("[data-fill]");
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      riseHeadings(root, rt);
      root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => (el.textContent = "0"));
    });

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", root);
      const distance = () => track.scrollWidth - window.innerWidth;
      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          pin: true,
          scrub: 0.8,
          start: "top top",
          end: () => "+=" + distance() * 1.15,
          invalidateOnRefresh: true,
          onUpdate: (self) => fill && gsap.set(fill, { scaleX: self.progress }),
        },
      });
      panels.forEach((panel, k) => {
        const parts = panel.querySelectorAll("[data-in]");
        const year = panel.querySelector("[data-year]");
        gsap.fromTo(
          year,
          { xPercent: 18 },
          {
            xPercent: -22,
            ease: "none",
            scrollTrigger:
              k === 0
                ? { trigger: pin, start: "top top", end: () => "+=" + window.innerWidth, scrub: true }
                : { containerAnimation: slide, trigger: panel, start: "left right", end: "right left", scrub: true },
          },
        );
        gsap.from(parts, {
          y: 70,
          autoAlpha: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.07,
          scrollTrigger:
            k === 0
              ? { trigger: pin, start: "top 70%", onEnter: () => countUp(panel, rt) }
              : { containerAnimation: slide, trigger: panel, start: "left 65%", toggleActions: "play none none reverse", onEnter: () => countUp(panel, rt) },
        });
      });
    });

    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-panel]", root).forEach((panel) => {
        gsap.from(panel.querySelectorAll("[data-in]"), {
          y: 50,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.07,
          scrollTrigger: { trigger: panel, start: "top 75%", onEnter: () => countUp(panel, rt) },
        });
      });
    });

    // the pin's spacer arrives after the triggers further down were measured: measure them again
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => {
      mm.revert();
      ScrollTrigger.refresh();
    };
  });
  return null;
}

/** Projects: each demo opens out of a smaller window as it scrolls into place; the words follow. */
export function WorkScene() {
  useScene("work", 2, (root, rt) => {
    const { gsap } = rt;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      riseHeadings(root, rt);
      gsap.utils.toArray<HTMLElement>("[data-row]", root).forEach((row) => {
        gsap.fromTo(
          row.querySelector("[data-frame]"),
          { clipPath: "inset(14% 10% 14% 10% round 28px)" },
          { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none", scrollTrigger: { trigger: row, start: "top 92%", end: "top 35%", scrub: 0.6 } },
        );
        gsap.from(row.querySelectorAll("[data-in]"), { y: 48, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: row, start: "top 70%" } });
      });
    });
    return () => mm.revert();
  });
  return null;
}

/** Skills: each flap falls from its hinge, with a small bounce as it lands. */
export function SkillsScene() {
  useScene("skills", 3, (root, rt) => {
    const { gsap } = rt;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      riseHeadings(root, rt);
      gsap.utils.toArray<HTMLElement>("[data-board-row]", root).forEach((row) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 85%" } });
        tl.from(row.querySelector("[data-group]"), { autoAlpha: 0, x: -24, duration: 0.7, ease: "power3.out" });
        tl.from(
          row.querySelectorAll("[data-flap]"),
          { rotateX: -96, transformPerspective: 600, transformOrigin: "50% 0%", autoAlpha: 0, duration: 0.75, ease: "back.out(2)", stagger: 0.07 },
          0.1,
        );
      });
    });
    return () => mm.revert();
  });
  return null;
}

/** Contact: the yellow field opens from the centre as the section scrolls in. */
export function ContactScene() {
  useScene("contact", 4, (root, rt) => {
    const { gsap } = rt;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        root.querySelector("[data-wipe]"),
        { clipPath: "circle(0% at 50% 60%)" },
        { clipPath: "circle(150% at 50% 60%)", ease: "none", scrollTrigger: { trigger: root, start: "top 85%", end: "top 5%", scrub: 0.6 } },
      );
      gsap.from(root.querySelector("[data-big]"), { yPercent: 40, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "top top", scrub: true } });
    });
    return () => mm.revert();
  });
  return null;
}
