"use client";

import { useRef, type RefObject } from "react";
import type { MotionValue } from "motion/react";
import { createRain, resizeRain, stepRain, type Rain } from "@/lib/sim/rain";
import { useCanvasLoop } from "@/lib/hooks";

type Props = {
  active: boolean;
  intensity: MotionValue<number>;
  wind: MotionValue<number>;
  umbrella: RefObject<{ x: number; y: number } | null>;
};

const UMBRELLA_R = 90;

export function RainCanvas({ active, intensity, wind, umbrella }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const rain = useRef<Rain | null>(null);

  useCanvasLoop(
    ref,
    (ctx, dt, w, h) => {
      if (!rain.current) rain.current = createRain(w, h, Math.round(Math.min(900, (w * h) / 1400)), 21);
      const r = rain.current;
      if (r.w !== w || r.h !== h) resizeRain(r, w, h);
      const wd = wind.get();
      const u = umbrella.current;
      stepRain(r, dt, { wind: wd, intensity: intensity.get(), umbrella: u ? { ...u, r: UMBRELLA_R } : null });
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(238,242,250,0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < r.active; i++) {
        const d = r.drops[i];
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - wd * d.len * 0.35, d.y - d.len);
      }
      ctx.stroke();
    },
    active,
  );

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
