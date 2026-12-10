"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "motion/react";
import { countUpValue } from "@/lib/format";

// PlateWiz: a salmon poke bowl gets scanned (again on every hover or tap); the ingredients it "finds"
// pop up on the photo and the estimate counts up. Illustrative numbers, not a measurement.

const READ = [
  { k: "kcal", v: 560 },
  { k: "protein", v: 32, u: "g" },
  { k: "carbs", v: 62, u: "g" },
  { k: "fat", v: 18, u: "g" },
];
// positions are fractions of the 4:3 photo
const FOUND = [
  { t: "Salmon", x: 0.6, y: 0.36 },
  { t: "Edamame", x: 0.5, y: 0.2 },
  { t: "Avocado", x: 0.52, y: 0.58 },
  { t: "Mango", x: 0.68, y: 0.72 },
  { t: "Seaweed", x: 0.44, y: 0.4 },
];
const MODES = ["photo", "text", "voice", "barcode", "quick add", "repeat"];

export function PlateVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  const [scan, setScan] = useState(0);
  const [p, setP] = useState(0);
  const [mode, setMode] = useState(0);

  useEffect(() => {
    if (!seen || reduced) return;
    const a = animate(0, 1, { duration: 1.1, delay: 1.0, onUpdate: setP });
    return () => a.stop();
  }, [seen, scan, reduced]);

  useEffect(() => {
    if (reduced || !inView) return;
    const id = setInterval(() => setMode((m) => (m + 1) % MODES.length), 1600);
    return () => clearInterval(id);
  }, [reduced, inView]);

  const v = reduced && seen ? 1 : p;
  const found = v > 0.05;

  return (
    <div ref={ref} className="absolute inset-0 cursor-pointer" onPointerEnter={() => setScan((s) => s + 1)} onClick={() => setScan((s) => s + 1)}>
      <div className="absolute left-1/2 top-1/2 aspect-[4/3] min-h-full min-w-full -translate-x-1/2 -translate-y-1/2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/salmon-poke-bowl.webp"
          alt="A salmon poke bowl with edamame, avocado, mango, cucumber and seaweed salad, seen from above"
          width={1200}
          height={900}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <AnimatePresence>
          {found &&
            FOUND.map((f, i) => (
              <motion.span
                key={`${scan}-${f.t}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-surface/95 px-2.5 py-1 text-[0.8125rem] font-semibold text-ink shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)]"
                style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%` }}
                initial={{ opacity: 0, scale: 0.6, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 22, delay: reduced ? 0 : i * 0.09 }}
              >
                <span aria-hidden className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: "var(--sunset)" }} />
                {f.t}
              </motion.span>
            ))}
        </AnimatePresence>
      </div>
      {seen && !reduced && (
        <motion.div
          key={scan}
          aria-hidden
          className="absolute inset-x-0 h-[2px] bg-amber shadow-[0_0_18px_3px_rgba(255,176,59,0.9)]"
          initial={{ top: "4%", opacity: 0 }}
          animate={{ top: ["4%", "96%"], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
        />
      )}
      <p className="mono pointer-events-none absolute left-3 top-3 rounded-[8px] bg-night/60 px-2.5 py-1 text-white backdrop-blur md:left-4 md:top-4">example scan · illustrative</p>
      <div className="absolute inset-x-3 bottom-3 rounded-[14px] bg-surface p-3.5 text-ink md:inset-x-auto md:bottom-4 md:left-4 md:w-[360px]">
        <dl className="tabular grid grid-cols-4 gap-2">
          {READ.map((r) => (
            <div key={r.k}>
              <dt className="mono text-muted">{r.k}</dt>
              <dd className="display mt-1 text-[1.625rem]">
                {countUpValue(v, r.v)}
                {r.u}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 border-t border-line pt-2 text-[0.8125rem]">
          Logged by{" "}
          <motion.span key={mode} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="inline-block font-semibold">
            {MODES[mode]}
          </motion.span>
          <span className="text-muted"> · one of six ways to log</span>
        </p>
      </div>
    </div>
  );
}
