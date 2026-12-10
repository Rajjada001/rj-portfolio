import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, TextureLoader, Vector2, WebGLRenderer } from "three";
import type { GLHandle } from "./field";

// StormWatch: the real GOES-16 frame of Irma, set turning. A swirl shader twists the clouds around
// the eye (breathing slowly), drifts them with low-frequency noise, and lets the pointer drag a
// smaller eddy through the bands. `boost` (hover, tap, scroll) tightens the spiral.

const frag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uBoost;
  uniform vec2 uPointer;
  uniform float uPointerOn;
  varying vec2 vUv;

  const vec2 EYE = vec2(0.495, 0.495);
  const float ASPECT = 16.0 / 9.0;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  vec2 swirl(vec2 uv, vec2 c, float amount, float radius) {
    vec2 d = (uv - c) * vec2(ASPECT, 1.0);
    float r = length(d);
    float a = amount * exp(-r / radius);
    float s = sin(a), co = cos(a);
    d = mat2(co, -s, s, co) * d;
    return c + d / vec2(ASPECT, 1.0);
  }

  void main() {
    vec2 uv = vUv;
    float breathe = 0.28 + 0.12 * sin(uTime * 0.35);
    uv = swirl(uv, EYE, breathe + uBoost * 0.9, 0.16);
    uv = swirl(uv, uPointer, uPointerOn * 0.8, 0.06);
    uv += (vec2(noise(uv * 6.0 + uTime * 0.05), noise(uv * 6.0 - uTime * 0.05)) - 0.5) * 0.006;
    vec3 col = texture2D(uMap, uv).rgb;
    float vign = smoothstep(1.15, 0.35, length((vUv - 0.5) * vec2(ASPECT, 1.0)));
    gl_FragColor = vec4(col * mix(0.72, 1.0, vign), 1.0);
  }
`;

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export type StormHandle = GLHandle & { boost(v: number): void; leave(): void };

export function mountStorm(canvas: HTMLCanvasElement, src: string, onFirstFrame: () => void): StormHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uMap: { value: null as unknown },
    uTime: { value: 0 },
    uBoost: { value: 0 },
    uPointer: { value: new Vector2(0.5, 0.5) },
    uPointerOn: { value: 0 },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, depthTest: false });
  const geometry = new PlaneGeometry(2, 2);
  scene.add(new Mesh(geometry, material));

  const target = { pointer: new Vector2(0.5, 0.5), on: 0, boost: 0 };
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let ready = false;
  let live = true;
  const t0 = performance.now();
  const frame = (now: number) => {
    if (!ready) return;
    uniforms.uTime.value = (now - t0) / 1000;
    uniforms.uPointer.value.lerp(target.pointer, 0.12);
    uniforms.uPointerOn.value += (target.on - uniforms.uPointerOn.value) * 0.08;
    uniforms.uBoost.value += (target.boost - uniforms.uBoost.value) * 0.05;
    renderer.render(scene, camera);
  };

  // the <img> underneath has already fetched this file, so the texture loads from cache
  const texture = new TextureLoader().load(src, () => {
    if (!live) return;
    ready = true;
    frame(performance.now());
    onFirstFrame();
  });
  uniforms.uMap.value = texture;

  return {
    start: () => renderer.setAnimationLoop(frame),
    stop: () => renderer.setAnimationLoop(null),
    pointer: (x, y) => {
      target.pointer.set(x, 1 - y);
      target.on = 1;
    },
    leave: () => {
      target.on = 0;
    },
    boost: (v) => {
      target.boost = v;
    },
    dispose: () => {
      live = false;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      texture.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
