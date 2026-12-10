"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, useVelocity } from "motion/react";
import { useLoopGate } from "@/lib/hooks";
import { useGL } from "@/lib/gl/useGL";
import type { StormHandle } from "@/lib/gl/storm";
import { RainCanvas } from "./RainCanvas";

// StormWatch's picture is the storm itself. three.js turns the real GOES-16 frame of Irma around its eye
// (tighter on hover, tap or a fast scroll) and the pointer drags an eddy through the bands; 2D rain
// thickens as you scroll in, with an umbrella under the pointer; three simulated alerts sit on Florida,
// and the Tampa alert's duplicate slides in and merges: deduplication made visible.

const IRMA = "/assets/irma-2017-09-10-goes16.webp";

type Alert = { id: string; place: string; x: number; y: number; event: string; zones: string; note: string; colour: string };
const ALERTS: Alert[] = [
  { id: "tpa", place: "Tampa Bay", x: 0.445, y: 0.34, event: "Hurricane Warning", zones: "Hillsborough · Pinellas · Pasco", note: "Delivered to 3 forecast zones over SSE", colour: "var(--coral)" },
  { id: "rsw", place: "Fort Myers", x: 0.49, y: 0.47, event: "Storm Surge Warning", zones: "Lee · Charlotte", note: "Stored once, fanned out live per instance", colour: "var(--amber)" },
  { id: "mia", place: "Miami", x: 0.575, y: 0.53, event: "Tropical Storm Warning", zones: "Miami-Dade · Broward", note: "Repeats in the feed are dropped by a Redis claim", colour: "var(--sky)" },
];

export function StormVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const glCanvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion() ?? false;
  const running = useLoopGate(ref);
  const [near, setNear] = useState(false);
  if (running && !near) setNear(true);
  const { handle, ready } = useGL<StormHandle>(glCanvas, async (c, first) => (await import("@/lib/gl/storm")).mountStorm(c, IRMA, first), near && !reduced, running);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.2, 1]);
  const boost = useMotionValue(0);
  const intensity = useTransform(() => Math.min(1, 0.2 + 0.6 * scrollYProgress.get() + boost.get()));
  const wind = useTransform(() => Math.max(-0.9, Math.min(0.9, 0.18 + velocity.get() / 3000)));
  useMotionValueEvent(velocity, "change", (v) => handle.current?.boost(Math.min(1, boost.get() * 1.6 + Math.abs(v) / 4000)));
  const umbrella = useRef<{ x: number; y: number } | null>(null);
  const release = useRef(0);
  const [open, setOpen] = useState<string | null>(null);
  const shown = ALERTS.find((a) => a.id === open);

  const at = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const toFrame = (e: React.PointerEvent) => {
    const r = frame.current!.getBoundingClientRect();
    handle.current?.pointer((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  const setBoost = (v: number) => {
    boost.set(v);
    handle.current?.boost(v * 1.6);
  };

  return (
    <div
      ref={ref}
      className="absolute inset-0"
      onPointerMove={(e) => {
        toFrame(e);
        if (e.pointerType === "mouse") umbrella.current = at(e);
      }}
      onPointerEnter={() => setBoost(0.35)}
      onPointerLeave={() => {
        setBoost(0);
        umbrella.current = null;
        handle.current?.leave();
      }}
      onPointerDown={(e) => {
        setBoost(0.35);
        toFrame(e);
        if (e.pointerType !== "mouse") {
          umbrella.current = at(e);
          window.clearTimeout(release.current);
          release.current = window.setTimeout(() => {
            umbrella.current = null;
            setBoost(0);
            handle.current?.leave();
          }, 1400);
        }
      }}
    >
      <motion.div ref={frame} className="absolute left-1/2 top-1/2 aspect-video min-h-full min-w-full -translate-x-1/2 -translate-y-1/2" style={{ scale: imgScale }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IRMA} alt="GOES-16 satellite image of Hurricane Irma over the Florida peninsula, 10 September 2017" width={1920} height={1080} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        <canvas ref={glCanvas} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} />
        {ALERTS.map((a) => (
          <Pin key={a.id} alert={a} open={open === a.id} setOpen={setOpen} running={running} />
        ))}
      </motion.div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-night/20" />
      <RainCanvas active={running} intensity={intensity} wind={wind} umbrella={umbrella} />

      <p className="mono pointer-events-none absolute left-3 top-3 rounded-[8px] bg-night/60 px-2.5 py-1 text-on-night backdrop-blur md:left-4 md:top-4">simulated alerts · move or tap for an umbrella</p>
      <div className="absolute inset-x-3 bottom-3 md:inset-x-auto md:bottom-4 md:left-4 md:w-[310px]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={shown?.id ?? "hint"}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2 }}
            className="rounded-[14px] bg-surface p-3.5 text-ink md:p-4"
          >
            {shown ? (
              <>
                <p className="mono text-muted">Simulated alert · {shown.place}</p>
                <p className="display-sm mt-1 text-[1.25rem]">{shown.event}</p>
                <p className="mt-0.5 text-[0.875rem]">{shown.zones}</p>
                <p className="mt-1.5 text-[0.875rem] font-medium text-sky-ink">{shown.note}</p>
              </>
            ) : (
              <p className="text-[0.9375rem]">
                <span className="font-semibold">Three alerts over Florida.</span> Hover or tap a pin to see how it was routed.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Pin({ alert, open, setOpen, running }: { alert: Alert; open: boolean; setOpen: (id: string | null) => void; running: boolean }) {
  return (
    <div className="absolute z-10" style={{ left: `${alert.x * 100}%`, top: `${alert.y * 100}%` }}>
      {alert.id === "tpa" && running && (
        <motion.span
          aria-hidden
          className="absolute -left-2 -top-2 h-4 w-4 rounded-full"
          style={{ background: alert.colour }}
          initial={{ x: 46, y: -30, opacity: 0 }}
          animate={{ x: [46, 46, 0, 0], y: [-30, -30, 0, 0], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 3.2, times: [0, 0.2, 0.6, 0.8], repeat: Infinity, repeatDelay: 2.5 }}
        />
      )}
      <button
        type="button"
        aria-pressed={open}
        aria-label={`${alert.event}, ${alert.place}`}
        onMouseEnter={() => setOpen(alert.id)}
        onFocus={() => setOpen(alert.id)}
        onClick={() => setOpen(alert.id)}
        className="group relative -ml-[22px] -mt-[22px] grid h-11 w-11 place-items-center rounded-full"
      >
        <span className={`absolute h-4 w-4 rounded-full ring-2 ring-white transition-transform duration-200 group-hover:scale-125 ${open ? "scale-125" : ""}`} style={{ background: alert.colour }} />
        {running && (
          <motion.span
            className="absolute h-4 w-4 rounded-full border-2"
            style={{ borderColor: alert.colour }}
            animate={{ scale: [1, 2.8], opacity: [0.9, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </button>
    </div>
  );
}
