import { describe, expect, it } from "vitest";
import { createStream, injectBad, stepStream } from "@/lib/sim/stream";
import { createRain, stepRain, activeDrops } from "@/lib/sim/rain";
import { createCdc, stepCdc } from "@/lib/sim/cdc";

const DT = 1 / 60;

describe("event stream", () => {
  it("moves events forward and keeps their count constant", () => {
    const s = createStream(6, 1000, 600, 1);
    const before = s.events.filter((e) => e.state === "flow").map((e) => e.x);
    const n = s.events.length;
    stepStream(s, DT, null);
    const after = s.events.filter((e) => e.state === "flow").map((e) => e.x);
    expect(after.some((x, i) => x > before[i])).toBe(true);
    for (let i = 0; i < 2000; i++) stepStream(s, DT, null);
    expect(s.events.length).toBe(n);
  });

  it("speeds up the lane under the pointer", () => {
    const a = createStream(6, 1000, 600, 2);
    const b = createStream(6, 1000, 600, 2);
    const lane0 = (s: typeof a) => s.events.filter((e) => e.lane === 0 && e.state === "flow");
    const x0 = lane0(a).map((e) => e.x);
    stepStream(a, DT, { x: 500, y: 10 });
    stepStream(b, DT, null);
    const da = lane0(a).map((e, i) => e.x - x0[i]);
    const db = lane0(b).map((e, i) => e.x - x0[i]);
    expect(da[0]).toBeGreaterThan(db[0] * 1.5);
  });

  it("routes bad events to the dead-letter lane", () => {
    const s = createStream(6, 1000, 600, 3);
    for (let i = 0; i < 600; i++) stepStream(s, DT, null);
    expect(s.dlqCount).toBeGreaterThan(0);
  });

  it("a load spike (rate) moves every lane faster", () => {
    const a = createStream(6, 1000, 600, 4);
    const b = createStream(6, 1000, 600, 4);
    const x0 = a.events.map((e) => e.x);
    stepStream(a, DT, null, 3);
    stepStream(b, DT, null);
    const i = a.events.findIndex((e) => e.state === "flow");
    expect(a.events[i].x - x0[i]).toBeCloseTo((b.events[i].x - x0[i]) * 3, 5);
  });

  it("an injected bad record ends in the dead-letter queue", () => {
    const s = createStream(6, 1000, 600, 5);
    for (const e of s.events) e.bad = false;
    expect(injectBad(s)).toBe(true);
    const before = s.dlqCount;
    for (let i = 0; i < 600; i++) stepStream(s, DT, null);
    expect(s.dlqCount).toBeGreaterThan(before);
  });
});

describe("rain", () => {
  it("falls down and drifts with the wind", () => {
    const r = createRain(800, 600, 200, 4);
    const d = r.drops[0];
    const [x, y] = [d.x, d.y];
    stepRain(r, DT, { wind: 1, intensity: 1, umbrella: null });
    expect(r.drops[0].y).toBeGreaterThan(y);
    expect(r.drops[0].x).toBeGreaterThan(x);
  });

  it("keeps drops out of the umbrella", () => {
    const r = createRain(800, 600, 400, 5);
    const umbrella = { x: 400, y: 300, r: 80 };
    for (let i = 0; i < 120; i++) stepRain(r, DT, { wind: 0.3, intensity: 1, umbrella });
    for (const d of r.drops.slice(0, activeDrops(r))) {
      expect(Math.hypot(d.x - umbrella.x, d.y - umbrella.y)).toBeGreaterThanOrEqual(umbrella.r - 0.001);
    }
  });

  it("scales active drops with intensity and recycles at the bottom", () => {
    const r = createRain(800, 600, 300, 6);
    stepRain(r, DT, { wind: 0, intensity: 0, umbrella: null });
    expect(activeDrops(r)).toBe(0);
    stepRain(r, DT, { wind: 0, intensity: 1, umbrella: null });
    expect(activeDrops(r)).toBe(300);
    for (let i = 0; i < 600; i++) stepRain(r, DT, { wind: 0, intensity: 1, umbrella: null });
    expect(r.drops.every((d) => d.y <= 600 + d.len)).toBe(true);
  });
});

describe("cdc", () => {
  it("writes contiguous, non-overlapping offset-range files and keeps deletes as ghosts", () => {
    const c = createCdc(7);
    for (let i = 0; i < 3000; i++) stepCdc(c, DT);
    expect(c.tiles.length).toBeGreaterThan(2);
    for (let i = 0; i < c.tiles.length; i++) {
      const t = c.tiles[i];
      expect(t.from).toBeLessThanOrEqual(t.to);
      expect(t.rows.map((r) => r.offset)).toEqual(Array.from({ length: t.to - t.from + 1 }, (_, k) => t.from + k));
      if (i > 0) expect(t.from).toBe(c.tiles[i - 1].to + 1);
    }
    const rows = c.tiles.flatMap((t) => t.rows);
    expect(rows.some((r) => r.op === "delete")).toBe(true);
    for (const r of rows) expect(r.ghost).toBe(r.op === "delete");
  });
});
