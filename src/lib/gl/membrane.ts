import type { GLHandle } from "./field";

/**
 * The hero's tension grid: a blueprint grid treated as a sprung membrane. The pointer presses a dent
 * into it, lines bend smoothly toward the dent and warm toward yellow where they are under strain; a
 * click or a tap sends a shockwave that the grid absorbs and settles from.
 *
 * Raw WebGL2, one full-screen triangle, no three.js. The physics are three small springs in JS, and the
 * loop sleeps as soon as everything has settled, so a still hero costs nothing at all.
 */

export type MembraneHandle = GLHandle & {
  /** pointer position in CSS px from the canvas's top-left; `hover` false lifts the press */
  move(x: number, y: number, hover: boolean): void;
  press(x: number, y: number, down: boolean, jump?: boolean): void;
  leave(): void;
};

const MAX_WAVES = 4;
const WAVE_LIFE = 2.6; // s

const vert = /* glsl */ `#version 300 es
  void main() {
    vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
    gl_Position = vec4(p, 0.0, 1.0);
  }
`;

const frag = /* glsl */ `#version 300 es
  precision highp float;
  uniform vec2 uSize;     // CSS px
  uniform float uDpr;
  uniform float uCell;    // CSS px
  uniform vec2 uP;        // dent centre, CSS px
  uniform float uS;       // press depth, 0 = flat
  uniform float uR;       // dent radius, CSS px
  uniform vec4 uW[${MAX_WAVES}]; // x, y, age (s), amplitude
  out vec4 o;

  const vec3 PAPER = vec3(0.949, 0.937, 0.902);
  const vec3 YELLOW = vec3(0.969, 0.788, 0.282);

  // 1 on a grid line of the given CSS width, antialiased in device pixels
  float lines(vec2 g, float widthCss) {
    vec2 fw = max(fwidth(g), vec2(1e-4));
    vec2 dist = abs(fract(g + 0.5) - 0.5) / fw;     // device px to the nearest line
    float half_ = widthCss * uDpr * 0.5;
    vec2 l = 1.0 - smoothstep(half_ - 0.5, half_ + 0.5, dist);
    return max(l.x, l.y);
  }

  void main() {
    vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
    vec2 g = p;

    // the dent: sample further out than we are, so the lines appear drawn in toward the pointer
    vec2 d = p - uP;
    float k = uS * exp(-dot(d, d) / (uR * uR));
    g += d * k * 0.55;

    // shockwaves: a push-pull ring that travels out and dies away
    for (int i = 0; i < ${MAX_WAVES}; i++) {
      vec4 w = uW[i];
      if (w.w <= 0.0) continue;
      vec2 dw = p - w.xy;
      float r = length(dw) + 1e-3;
      float x = (r - w.z * 760.0) / 95.0;
      float env = w.w * exp(-w.z * 1.9);
      g += (dw / r) * env * 24.0 * (-x * exp(-x * x) * 2.33);
    }

    float strain = smoothstep(2.0, 32.0, length(g - p));
    vec2 gc = (g - 0.5) / uCell;
    float minor = lines(gc, 1.0);
    float major = lines(gc / 4.0, 1.0);
    float a = max(minor * 0.06, major * 0.11);
    a = mix(a, max(minor, major) * 0.55, strain);
    vec3 col = mix(PAPER, YELLOW, strain);

    // crosshair at the dent
    vec2 c = abs(p - uP);
    float arm = (1.0 - smoothstep(0.4, 1.2, c.y)) * step(6.0, c.x) * (1.0 - smoothstep(16.0, 17.0, c.x));
    arm = max(arm, (1.0 - smoothstep(0.4, 1.2, c.x)) * step(6.0, c.y) * (1.0 - smoothstep(16.0, 17.0, c.y)));
    float cross_ = arm * clamp(uS, 0.0, 1.0) * 0.9;
    col = mix(col, YELLOW, cross_);
    a = max(a, cross_);

    o = vec4(col * a, a);
  }
`;

function shader(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

/**
 * Compiles and links without blocking the page: where the GPU driver offers parallel compilation
 * (KHR_parallel_shader_compile), we wait for it a frame at a time instead of stalling on the status
 * query, which on a slow phone is a long task of its own.
 */
async function program(gl: WebGL2RenderingContext) {
  const vs = shader(gl, gl.VERTEX_SHADER, vert);
  const fs = shader(gl, gl.FRAGMENT_SHADER, frag);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  if (ext) {
    while (!gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) {
      await new Promise((r) => setTimeout(r, 16));
    }
  }
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs) || gl.getProgramInfoLog(prog) || "link");
  }
  return prog;
}

/** a damped spring step; returns the new [value, velocity] */
function spring(x: number, v: number, target: number, k: number, c: number, dt: number): [number, number] {
  v += (-k * (x - target) - c * v) * dt;
  return [x + v * dt, v];
}

export async function mountMembrane(canvas: HTMLCanvasElement, onFirstFrame: () => void): Promise<MembraneHandle> {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) throw new Error("webgl2");

  const prog = await program(gl);
  gl.useProgram(prog);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { size: u("uSize"), dpr: u("uDpr"), cell: u("uCell"), p: u("uP"), s: u("uS"), r: u("uR"), w: u("uW") };

  // ----- state -----
  let w = 1, h = 1, dpr = 1, cell = 64;
  const pos = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
  const depth = { s: 0, v: 0, t: 0 };
  let hovering = false;
  let pressed = false;
  const waves: { x: number; y: number; age: number; amp: number }[] = [];
  const wbuf = new Float32Array(MAX_WAVES * 4);

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    cell = parseFloat(getComputedStyle(canvas).getPropertyValue("--cell")) || 64;
  };

  const draw = () => {
    gl.uniform2f(U.size, w, h);
    gl.uniform1f(U.dpr, dpr);
    gl.uniform1f(U.cell, cell);
    gl.uniform2f(U.p, pos.x, pos.y);
    gl.uniform1f(U.s, Math.max(0, depth.s));
    gl.uniform1f(U.r, Math.min(220, Math.max(120, Math.min(w, h) * 0.24)));
    wbuf.fill(0);
    waves.forEach((v, i) => wbuf.set([v.x, v.y, v.age, v.amp], i * 4));
    gl.uniform4fv(U.w, wbuf);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // ----- the loop: runs only while something moves -----
  let allowed = false;
  let raf = 0;
  let last = 0;
  let first = true;

  const settled = () =>
    waves.length === 0 &&
    Math.abs(pos.x - pos.tx) < 0.2 && Math.abs(pos.y - pos.ty) < 0.2 &&
    Math.abs(pos.vx) + Math.abs(pos.vy) < 0.5 &&
    Math.abs(depth.s - depth.t) < 0.002 && Math.abs(depth.v) < 0.01;

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    // two half steps keep the springs stable on a slow frame
    for (let i = 0; i < 2; i++) {
      const s = dt / 2;
      [pos.x, pos.vx] = spring(pos.x, pos.vx, pos.tx, 230, 27, s);
      [pos.y, pos.vy] = spring(pos.y, pos.vy, pos.ty, 230, 27, s);
      [depth.s, depth.v] = spring(depth.s, depth.v, depth.t, 140, 15, s);
    }
    for (const v of waves) v.age += dt;
    while (waves.length && waves[0].age > WAVE_LIFE) waves.shift();
    draw();
    if (first) {
      first = false;
      onFirstFrame();
    }
    if (settled()) {
      pos.x = pos.tx; pos.y = pos.ty; depth.s = depth.t;
      draw();
      raf = 0;
      last = 0;
      return;
    }
    raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (allowed && !raf) raf = requestAnimationFrame(frame);
  };

  const target = () => {
    depth.t = pressed ? 1.7 : hovering ? 1 : 0;
  };

  const wave = (x: number, y: number, amp: number) => {
    if (waves.length >= MAX_WAVES) waves.shift();
    waves.push({ x, y, age: 0, amp });
  };

  resize();
  pos.x = pos.tx = w * 0.7;
  pos.y = pos.ty = h * 0.55;
  const ro = new ResizeObserver(() => {
    resize();
    if (raf) return;
    draw();
  });
  ro.observe(canvas);

  // arrival: one wave rolls across the page, so the grid announces that it can be touched
  wave(w * 0.7, h * 0.55, 0.9);

  return {
    start() {
      allowed = true;
      wake();
    },
    stop() {
      allowed = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    },
    pointer(x, y) {
      pos.tx = x;
      pos.ty = y;
      wake();
    },
    move(x, y, hover) {
      if (!hovering && hover) {
        // arriving from outside: start the dent where the pointer is, not where it was left
        pos.x = pos.tx = x;
        pos.y = pos.ty = y;
        pos.vx = pos.vy = 0;
      }
      pos.tx = x;
      pos.ty = y;
      hovering = hover;
      target();
      wake();
    },
    press(x, y, down, jump) {
      if (jump) {
        pos.x = pos.tx = x;
        pos.y = pos.ty = y;
        pos.vx = pos.vy = 0;
      }
      pressed = down;
      if (!down) wave(x, y, 1);
      target();
      wake();
    },
    leave() {
      hovering = false;
      pressed = false;
      target();
      wake();
    },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
