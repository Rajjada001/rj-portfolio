"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createCdc, stepCdc, type Cdc, type Op } from "@/lib/sim/cdc";
import { useLoopGate } from "@/lib/hooks";
import { useGL } from "@/lib/gl/useGL";
import type { LakeHandle } from "@/lib/gl/lake";

// CDC Lakehouse: a three.js lake where change rows ride a Kafka topic and settle into day-partitioned
// Parquet files. "Replay offsets" re-sends the newest file's rows; they arrive, find it already
// committed, and dissolve: replays never duplicate data. Static drawing for reduced motion / no WebGL.

const OP: Record<Op, string> = { insert: "#3ddc97", update: "#eef2fa", delete: "#ff6a4d" };
const dayLabel = (day: number) => `2026-12-${String(1 + (day % 28)).padStart(2, "0")}`;

function StaticLake({ c }: { c: Cdc }) {
  const tiles = c.tiles.slice(-8);
  return (
    <svg viewBox="0 0 360 200" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff6a4d" stopOpacity="0.35" />
          <stop offset="0.45" stopColor="#0b1424" />
        </linearGradient>
      </defs>
      <rect width="360" height="200" fill="url(#lake)" />
      <rect x="20" y="104" width="110" height="8" rx="2" fill="#1f2f4d" />
      {tiles.map((t, i) => {
        const x = 160 + (i % 4) * 44;
        const y = 60 + Math.floor(i / 4) * 56;
        return t.rows.map((r, k) => (
          <rect key={r.offset} x={x} y={y + 36 - k * 11} width="34" height="9" rx="1.5" fill={OP[r.ghost ? "delete" : r.op]} opacity={r.ghost ? 0.6 : 1} />
        ));
      })}
    </svg>
  );
}

export function CdcVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion() ?? false;
  const running = useLoopGate(ref);
  const [near, setNear] = useState(false);
  if (running && !near) setNear(true);
  const [c] = useState<Cdc>(() => {
    const sim = createCdc(3);
    for (let i = 0; i < 900; i++) stepCdc(sim, 1 / 30); // start with files already written
    return sim;
  });
  const [, setTick] = useState(0);
  const [replayed, setReplayed] = useState(0);
  const back = useRef(0);
  const { handle, ready } = useGL<LakeHandle>(
    canvas,
    async (el, first) => (await import("@/lib/gl/lake")).mountLake(el, c, first, () => setTick((t) => t + 1)),
    near && !reduced,
    running,
  );

  const newest = c.tiles[c.tiles.length - 1];
  const onReplay = () => {
    handle.current?.replay();
    setReplayed((n) => n + 1);
    window.clearTimeout(back.current);
    back.current = window.setTimeout(() => setReplayed(0), 3400);
  };

  return (
    <div
      ref={ref}
      className="absolute inset-0"
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        handle.current?.pointer((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      }}
    >
      {!ready && <StaticLake c={c} />}
      <canvas ref={canvas} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} />

      <p className="mono pointer-events-none absolute left-3 top-3 rounded-[8px] bg-night/60 px-2.5 py-1 text-on-night backdrop-blur md:left-4 md:top-4">live pipeline · simulated</p>
      <ul className="mono pointer-events-none absolute right-3 top-3 hidden gap-3 rounded-[8px] bg-night/60 px-2.5 py-1 text-on-night backdrop-blur sm:flex md:right-4 md:top-4">
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-[2px] bg-mint" />insert</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-[2px] bg-on-night" />update</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-[2px] bg-coral" />delete, kept</li>
      </ul>

      <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-end gap-2 md:inset-x-4 md:bottom-4">
        <div className="tabular min-w-0 flex-1 rounded-[14px] bg-surface p-3 text-[0.8125rem] text-ink" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={replayed ? `r${replayed}` : "file"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              {newest && (replayed ? (
                <>
                  <span className="block font-semibold">Replayed offsets {newest.from}–{newest.to}</span>
                  <span className="block text-muted">file already committed · 0 duplicate rows written</span>
                </>
              ) : (
                <>
                  <span className="block truncate font-semibold">day={dayLabel(newest.day)}/part-{newest.from}-{newest.to}.parquet</span>
                  <span className="block text-muted">offsets committed only after upload</span>
                </>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
        {ready && (
          <button type="button" onClick={onReplay} className="btn btn-sm btn-light shrink-0">
            Replay offsets
          </button>
        )}
      </div>
    </div>
  );
}
