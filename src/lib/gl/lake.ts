import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshLambertMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import { FILES_PER_DAY, ROWS_PER_FILE, dayOf, stepCdc, type Cdc, type Op } from "@/lib/sim/cdc";
import type { GLHandle } from "./field";

// CDC Lakehouse as a scene: a Kafka topic (the pipe on the left) carries change rows out over a dark lake
// lit by the Tampa sunset. Each Parquet file is a stack of four row blocks in a day-partitioned grid;
// new files drop into place, deleted rows stay as coral ghosts. `replay()` re-sends the last file's
// offsets: the rows fly in, find the file already committed, and dissolve. No duplicate is written.

const NIGHT = new Color("#0b1424");
const OP_COLOUR: Record<Op, Color> = { insert: new Color("#3ddc97"), update: new Color("#eef2fa"), delete: new Color("#ff6a4d") };
const DAYS = 4;
const BLOCK = 0.62;
const GAP_X = 1.05;
const GAP_Z = 1.25;
const PIPE_FROM = -7.2;
const PIPE_TO = -2.4;

const lakeFrag = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  void main() {
    vec3 night = vec3(0.043, 0.078, 0.141);
    vec3 coral = vec3(1.0, 0.416, 0.302);
    vec3 amber = vec3(1.0, 0.690, 0.231);
    // the sunset's reflection: a warm band toward the far shore, broken by ripples
    float far = smoothstep(0.35, 1.0, vUv.y);
    float ripple = noise(vec2(vUv.x * 40.0, vUv.y * 160.0 - uTime * 0.6)) * noise(vec2(vUv.x * 12.0 + uTime * 0.05, vUv.y * 30.0));
    float band = far * (0.25 + 0.75 * smoothstep(0.25, 0.75, ripple)) * smoothstep(1.0, 0.2, abs(vUv.x - 0.55) * 1.6);
    vec3 col = mix(night, mix(coral, amber, vUv.x), band * 0.55);
    col += vec3(0.02, 0.03, 0.06) * (1.0 - far);
    gl_FragColor = vec4(col, 1.0);
  }
`;
const lakeVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

export type LakeHandle = GLHandle & { replay(): void };

type Fly = { from: number; t: number; x: number; z: number; colour: Color; dissolve: boolean };

export function mountLake(canvas: HTMLCanvasElement, sim: Cdc, onFirstFrame: () => void, onTile: () => void): LakeHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  renderer.setClearColor(NIGHT);
  const scene = new Scene();
  scene.fog = new Fog(NIGHT, 14, 30);
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  const look = { x: -1.1, y: 0.5, z: 0 };

  scene.add(new HemisphereLight(0xb9c8ff, 0x0b1424, 1.4));
  const sun = new DirectionalLight(0xffb03b, 2.2);
  sun.position.set(-4, 6, -8);
  scene.add(sun);
  const fill = new DirectionalLight(0x4d7cff, 0.8);
  fill.position.set(6, 3, 6);
  scene.add(fill);

  const lakeMat = new ShaderMaterial({ uniforms: { uTime: { value: 0 } }, vertexShader: lakeVert, fragmentShader: lakeFrag });
  const lakeGeo = new PlaneGeometry(40, 30);
  const lake = new Mesh(lakeGeo, lakeMat);
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0, -0.01, -4);
  scene.add(lake);

  // the Kafka topic: a long low pipe
  const pipeGeo = new BoxGeometry(PIPE_TO - PIPE_FROM, 0.18, 0.5);
  const pipeMat = new MeshLambertMaterial({ color: 0x1f2f4d });
  const pipe = new Mesh(pipeGeo, pipeMat);
  pipe.position.set((PIPE_FROM + PIPE_TO) / 2, 0.09, 0);
  scene.add(pipe);

  // file pads: one per slot in the day-partitioned grid
  const padGeo = new BoxGeometry(BLOCK + 0.2, 0.04, BLOCK + 0.2);
  const padMat = new MeshLambertMaterial({ color: 0x15223a });
  const pads = new InstancedMesh(padGeo, padMat, DAYS * FILES_PER_DAY);
  const dummy = new Object3D();
  const slot = (dayRow: number, file: number) => ({ x: file * GAP_X, z: (dayRow - (DAYS - 1) / 2) * GAP_Z });
  for (let d = 0; d < DAYS; d++)
    for (let f = 0; f < FILES_PER_DAY; f++) {
      const s = slot(d, f);
      dummy.position.set(s.x, 0.02, s.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pads.setMatrixAt(d * FILES_PER_DAY + f, dummy.matrix);
    }
  scene.add(pads);

  const blockGeo = new BoxGeometry(BLOCK, 0.2, BLOCK);
  const blockMat = new MeshLambertMaterial({ color: 0xffffff });
  const MAX_BLOCKS = DAYS * FILES_PER_DAY * ROWS_PER_FILE;
  const blocks = new InstancedMesh(blockGeo, blockMat, MAX_BLOCKS);
  blocks.frustumCulled = false;
  scene.add(blocks);

  const flyGeo = new BoxGeometry(0.22, 0.22, 0.22);
  const flyMat = new MeshLambertMaterial({ color: 0xffffff, emissive: 0x332211 });
  const MAX_FLY = 40;
  const flyers = new InstancedMesh(flyGeo, flyMat, MAX_FLY);
  flyers.frustumCulled = false;
  scene.add(flyers);

  // when each file first appeared (for the drop-in animation)
  const born = new Map<number, number>();
  let lastTiles = sim.tiles.length;
  let replays: Fly[] = [];
  let pointer = new Vector2(0, 0);
  const target = new Vector2(0, 0);

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole scene in frame on tall phone cards
    camera.fov = w / h < 1 ? 46 : 32;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const t0 = performance.now();
  let last = t0;
  let first = true;

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = (now - t0) / 1000;
    stepCdc(sim, dt);
    if (sim.tiles.length !== lastTiles || (sim.tiles.length && !born.has(sim.tiles[sim.tiles.length - 1].from))) {
      for (const t of sim.tiles) if (!born.has(t.from)) born.set(t.from, now);
      if (born.size > 64) for (const k of [...born.keys()].slice(0, born.size - 32)) born.delete(k);
      lastTiles = sim.tiles.length;
      onTile();
    }

    // camera: a slow drift plus the pointer
    pointer = pointer.lerp(target, 0.05);
    const a = 0.65 + Math.sin(time * 0.12) * 0.08 + pointer.x * 0.25;
    camera.position.set(look.x + Math.sin(a) * 10.5, 5.4 + pointer.y * 1.2, look.z + Math.cos(a) * 10.5);
    camera.lookAt(look.x, look.y, look.z);
    lakeMat.uniforms.uTime.value = time;

    // files: the newest DAYS days, each in its own row
    const newestDay = sim.tiles.length ? sim.tiles[sim.tiles.length - 1].day : 0;
    let n = 0;
    for (const tile of sim.tiles) {
      const row = DAYS - 1 - (newestDay - tile.day);
      if (row < 0) continue;
      const file = Math.floor((tile.from - 1000) / ROWS_PER_FILE) % FILES_PER_DAY;
      const s = slot(row, file);
      const age = (now - (born.get(tile.from) ?? 0)) / 1000;
      tile.rows.forEach((r, k) => {
        const drop = ease(age * 1.6 - k * 0.18);
        const y = 0.14 + k * 0.24 + (1 - drop) * 3.5;
        dummy.position.set(s.x, y, s.z);
        const sc = r.ghost ? 0.55 : 1;
        dummy.scale.set(sc, r.ghost ? 0.5 : 1, sc);
        dummy.updateMatrix();
        blocks.setMatrixAt(n, dummy.matrix);
        blocks.setColorAt(n, OP_COLOUR[r.ghost ? "delete" : r.op]);
        n++;
      });
    }
    blocks.count = n;
    blocks.instanceMatrix.needsUpdate = true;
    if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;

    // rows in flight along the topic, then replayed rows flying to their (already written) file
    let m = 0;
    for (const r of sim.inflight) {
      if (m >= MAX_FLY) break;
      dummy.position.set(PIPE_FROM + r.progress * (PIPE_TO - PIPE_FROM), 0.32 + Math.sin(r.progress * Math.PI) * 0.25, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      flyers.setMatrixAt(m, dummy.matrix);
      flyers.setColorAt(m, OP_COLOUR[r.op]);
      m++;
    }
    replays = replays.filter((f) => f.t < 1.6);
    for (const f of replays) {
      if (m >= MAX_FLY) break;
      f.t += dt * 0.9;
      const p = ease(f.t);
      const x = PIPE_TO + (f.x - PIPE_TO) * p;
      const y = 0.32 + Math.sin(p * Math.PI) * 2.2;
      const z = f.z * p;
      const fade = f.t > 1 ? Math.max(0, 1 - (f.t - 1) / 0.6) : 1; // dissolves on arrival: already committed
      dummy.position.set(x, y + (f.t > 1 ? (f.t - 1) * 1.2 : 0), z);
      dummy.scale.setScalar(fade);
      dummy.updateMatrix();
      flyers.setMatrixAt(m, dummy.matrix);
      flyers.setColorAt(m, f.colour);
      m++;
    }
    flyers.count = m;
    flyers.instanceMatrix.needsUpdate = true;
    if (flyers.instanceColor) flyers.instanceColor.needsUpdate = true;

    renderer.render(scene, camera);
    if (first) {
      first = false;
      onFirstFrame();
    }
  };
  // settle every existing file in place for the first frame
  for (const t of sim.tiles) born.set(t.from, t0 - 10000);
  frame(performance.now());

  return {
    start: () => {
      last = performance.now();
      renderer.setAnimationLoop(frame);
    },
    stop: () => renderer.setAnimationLoop(null),
    pointer: (x, y) => target.set(x - 0.5, 0.5 - y),
    replay: () => {
      const tile = sim.tiles[sim.tiles.length - 1];
      if (!tile) return;
      const newestDay = tile.day;
      const s = slot(DAYS - 1 - (newestDay - dayOf(tile.from)), Math.floor((tile.from - 1000) / ROWS_PER_FILE) % FILES_PER_DAY);
      tile.rows.forEach((r, k) => replays.push({ from: r.offset, t: -k * 0.12, x: s.x, z: s.z, colour: OP_COLOUR[r.op], dissolve: true }));
    },
    dispose: () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      for (const g of [lakeGeo, pipeGeo, padGeo, blockGeo, flyGeo]) g.dispose();
      for (const mat of [lakeMat, pipeMat, padMat, blockMat, flyMat]) mat.dispose();
      renderer.dispose();
    },
  };
}
