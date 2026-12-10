import { rng } from "./rng";

export type Drop = { x: number; y: number; vy: number; len: number };
export type Rain = { w: number; h: number; drops: Drop[]; active: number; rand: () => number };
export type RainOpts = { wind: number; intensity: number; umbrella: { x: number; y: number; r: number } | null };

export function createRain(w: number, h: number, count: number, seed: number): Rain {
  const rand = rng(seed);
  const drops: Drop[] = Array.from({ length: count }, () => ({
    x: rand() * w,
    y: rand() * h,
    vy: 700 + rand() * 600,
    len: 10 + rand() * 18,
  }));
  return { w, h, drops, active: 0, rand };
}

export function activeDrops(r: Rain): number {
  return r.active;
}

export function resizeRain(r: Rain, w: number, h: number) {
  const kx = w / (r.w || 1);
  const ky = h / (r.h || 1);
  for (const d of r.drops) {
    d.x *= kx;
    d.y *= ky;
  }
  r.w = w;
  r.h = h;
}

/** wind: horizontal drift as a fraction of fall speed (−1..1). intensity: 0..1 share of drops falling. */
export function stepRain(r: Rain, dt: number, { wind, intensity, umbrella }: RainOpts): Rain {
  r.active = Math.round(r.drops.length * Math.min(1, Math.max(0, intensity)));
  for (let i = 0; i < r.active; i++) {
    const d = r.drops[i];
    d.y += d.vy * dt;
    d.x += wind * d.vy * 0.35 * dt;
    if (d.y > r.h + d.len) {
      d.y = -d.len - r.rand() * 40;
      d.x = r.rand() * (r.w + 200) - 100 - wind * 120;
    }
    if (d.x > r.w + 60) d.x -= r.w + 120;
    else if (d.x < -60) d.x += r.w + 120;
    if (umbrella) {
      let dx = d.x - umbrella.x;
      let dy = d.y - umbrella.y;
      let dist = Math.hypot(dx, dy);
      if (dist < umbrella.r) {
        // slide off the canopy sideways, then project back onto the rim
        d.x += (dx >= 0 ? 1 : -1) * 260 * dt;
        dx = d.x - umbrella.x;
        dy = d.y - umbrella.y;
        dist = Math.hypot(dx, dy);
        // push the drop to the umbrella's rim; straight above the centre, slide it sideways
        const ux = dist > 0.0001 ? dx / dist : 1;
        const uy = dist > 0.0001 ? dy / dist : 0;
        d.x = umbrella.x + ux * umbrella.r;
        d.y = umbrella.y + uy * umbrella.r;
      }
    }
  }
  return r;
}
