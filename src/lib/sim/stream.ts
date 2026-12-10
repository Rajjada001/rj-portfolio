import { rng } from "./rng";

// Kafka-style partitions: events flow left→right along lanes. A rare "bad" event fails at the
// consumer (55% across) and drops into the dead-letter queue below.

export type StreamEvent = {
  lane: number;
  x: number;
  len: number;
  speed: number;
  bad: boolean;
  state: "flow" | "dlq";
  drop: number; // px fallen while in the DLQ
  vy: number;
};

export type StreamState = {
  lanes: number;
  w: number;
  h: number;
  events: StreamEvent[];
  dlqCount: number;
  rand: () => number;
};

const PER_LANE = 7;
const BAD_RATE = 1 / 40;
export const CONSUMER_AT = 0.55;

export function createStream(lanes: number, w: number, h: number, seed: number): StreamState {
  const rand = rng(seed);
  const events: StreamEvent[] = [];
  for (let lane = 0; lane < lanes; lane++) {
    const speed = 110 + rand() * 120;
    for (let i = 0; i < PER_LANE; i++) {
      events.push({
        lane,
        x: -w * 0.2 + rand() * w * 1.2,
        len: 18 + rand() * 80,
        speed: speed * (0.9 + rand() * 0.2),
        bad: rand() < BAD_RATE * 3,
        state: "flow",
        drop: 0,
        vy: 0,
      });
    }
  }
  return { lanes, w, h, events, dlqCount: 0, rand };
}

export function resizeStream(s: StreamState, w: number, h: number) {
  const k = w / (s.w || 1);
  for (const e of s.events) e.x *= k;
  s.w = w;
  s.h = h;
}

export function laneAt(s: StreamState, y: number): number {
  return Math.min(s.lanes - 1, Math.max(0, Math.floor(y / (s.h / s.lanes))));
}

function recycle(s: StreamState, e: StreamEvent) {
  e.state = "flow";
  e.x = -e.len - s.rand() * s.w * 0.3;
  e.drop = 0;
  e.vy = 0;
  e.bad = s.rand() < BAD_RATE;
}

/** `rate` scales every lane (a load spike); the lane under the pointer still runs 2.4x hotter. */
export function stepStream(s: StreamState, dt: number, pointer: { x: number; y: number } | null, rate = 1): StreamState {
  const hot = pointer ? laneAt(s, pointer.y) : -1;
  for (const e of s.events) {
    if (e.state === "flow") {
      e.x += e.speed * rate * (e.lane === hot ? 2.4 : 1) * dt;
      if (e.bad && e.x > s.w * CONSUMER_AT) {
        e.state = "dlq";
        s.dlqCount++;
      } else if (e.x > s.w) {
        recycle(s, e);
      }
    } else {
      e.vy += 1400 * dt;
      e.drop += e.vy * dt;
      e.x += e.speed * 0.15 * dt;
      if (e.drop > s.h * 1.5) recycle(s, e);
    }
  }
  return s;
}

/** Marks the flowing event furthest from the consumer (still upstream of it) as bad, so it will dead-letter. */
export function injectBad(s: StreamState): boolean {
  let pick: StreamEvent | null = null;
  for (const e of s.events) {
    if (e.state !== "flow" || e.bad || e.x > s.w * CONSUMER_AT * 0.6) continue;
    if (!pick || e.x > pick.x) pick = e;
  }
  if (!pick) return false;
  pick.bad = true;
  return true;
}
