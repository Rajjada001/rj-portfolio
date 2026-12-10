"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import type { ProjectId } from "@/content/resume";
import { useAfterLoad } from "./motion";

// Each demo, with Motion, is its own chunk, never part of the page's first JavaScript. It mounts when
// its frame comes within about two screens of view or the keyboard enters the projects; its code is
// fetched ahead a few seconds after the page went idle, so that mount is instant. The frame's size is set by the server
// markup around it, so nothing moves when a demo arrives.
const LOAD: Record<ProjectId, () => Promise<ComponentType>> = {
  stormwatch: () => import("../projects/StormWatch").then((m) => m.StormVisual),
  cdc: () => import("../projects/CdcLakehouse").then((m) => m.CdcVisual),
  platewiz: () => import("../projects/PlateWiz").then((m) => m.PlateVisual),
};

type Loaded = { View: ComponentType; Config: typeof import("motion/react").MotionConfig };

export function Demo({ id }: { id: ProjectId }) {
  const box = useRef<HTMLDivElement>(null);
  const live = useAfterLoad(2);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const started = useRef(false);
  const start = useRef(() => {
    if (started.current) return;
    started.current = true;
    Promise.all([LOAD[id](), import("motion/react")]).then(([View, m]) => setLoaded({ View, Config: m.MotionConfig }));
  });

  // a keyboard visitor gets the demos at their first Tab, several stops before the projects, so the
  // controls inside them are always there to tab to; focus inside the projects starts them too
  useEffect(() => {
    const work = document.getElementById("work");
    const go = () => start.current();
    const key = (e: KeyboardEvent) => e.key === "Tab" && go();
    window.addEventListener("keydown", key);
    work?.addEventListener("focusin", go);
    return () => {
      window.removeEventListener("keydown", key);
      work?.removeEventListener("focusin", go);
    };
  }, []);

  // otherwise, once the page is idle: mount as the frame nears the screen
  useEffect(() => {
    const el = box.current;
    if (!el || !live) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && start.current(), { rootMargin: "200% 0px" });
    io.observe(el);
    // fetch the code a few seconds later regardless, so a fast keyboard finds it ready (mounting waits)
    const late = window.setTimeout(() => void Promise.all([LOAD[id](), import("motion/react")]), 3000);
    return () => {
      io.disconnect();
      window.clearTimeout(late);
    };
  }, [live, id]);

  return (
    <div ref={box} className="absolute inset-0">
      {loaded && (
        <loaded.Config reducedMotion="user">
          <loaded.View />
        </loaded.Config>
      )}
    </div>
  );
}
