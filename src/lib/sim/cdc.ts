import { rng } from "./rng";

// Change data capture: rows (insert/update/delete) travel Postgres → Kafka → Parquet files.
// Files hold a contiguous offset range; deletes are kept as ghost rows (auditable).

export type Op = "insert" | "update" | "delete";
export type InFlight = { offset: number; op: Op; day: number; progress: number };
export type FileRow = { offset: number; op: Op; ghost: boolean };
export type Tile = { day: number; from: number; to: number; rows: FileRow[] };
export type Cdc = { nextOffset: number; spawnIn: number; inflight: InFlight[]; tiles: Tile[]; rand: () => number };

export const ROWS_PER_FILE = 4;
export const FILES_PER_DAY = 3;
const MAX_TILES = 12;
const SPAWN_EVERY = 0.32;
const TRAVEL_SPEED = 0.55; // progress per second

export function createCdc(seed: number): Cdc {
  return { nextOffset: 1000, spawnIn: 0, inflight: [], tiles: [], rand: rng(seed) };
}

function pickOp(r: number): Op {
  return r < 0.6 ? "insert" : r < 0.85 ? "update" : "delete";
}

export function dayOf(offset: number): number {
  return Math.floor((offset - 1000) / (ROWS_PER_FILE * FILES_PER_DAY));
}

export function stepCdc(c: Cdc, dt: number): Cdc {
  c.spawnIn -= dt;
  if (c.spawnIn <= 0) {
    c.spawnIn += SPAWN_EVERY;
    const offset = c.nextOffset++;
    c.inflight.push({ offset, op: pickOp(c.rand()), day: dayOf(offset), progress: 0 });
  }
  for (const row of c.inflight) row.progress += TRAVEL_SPEED * dt;
  // rows arrive in offset order (same speed, spawned in order), so files stay contiguous
  while (c.inflight.length && c.inflight[0].progress >= 1) {
    const row = c.inflight.shift()!;
    let tile = c.tiles[c.tiles.length - 1];
    if (!tile || tile.rows.length >= ROWS_PER_FILE) {
      tile = { day: row.day, from: row.offset, to: row.offset - 1, rows: [] };
      c.tiles.push(tile);
      if (c.tiles.length > MAX_TILES) c.tiles.shift();
    }
    tile.rows.push({ offset: row.offset, op: row.op, ghost: row.op === "delete" });
    tile.to = row.offset;
  }
  return c;
}
