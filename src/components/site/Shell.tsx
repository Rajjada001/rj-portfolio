"use client";

import { useEffect, type ReactNode } from "react";
import { Cursor, loadRuntime, SmoothScroll, useAfterLoad } from "./motion";

/** The page's client frame: smooth scrolling, the follower cursor, and the nav's two states
 *  (a ground once the page moves; dark type over the yellow contact field). */
export function Shell({ children }: { children: ReactNode }) {
  // the ground: a plain passive listener, so it works from the very first scroll
  useEffect(() => {
    const nav = document.getElementById("site-nav");
    const on = () => nav?.classList.toggle("is-scrolled", window.scrollY > 60);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // over the yellow: needs the page's final layout (the experience pin), so it waits for idle
  const live = useAfterLoad(5);
  useEffect(() => {
    if (!live) return;
    let st: { kill(): void } | null = null;
    let gone = false;
    loadRuntime().then(({ ScrollTrigger }) => {
      if (!gone) st = ScrollTrigger.create({ trigger: "#contact", start: "top 40px", end: "bottom top", toggleClass: { targets: "#site-nav", className: "on-yellow" } });
    });
    return () => {
      gone = true;
      st?.kill();
    };
  }, [live]);
  return (
    <SmoothScroll>
      <Cursor />
      {children}
    </SmoothScroll>
  );
}
