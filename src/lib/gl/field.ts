import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from "three";

// The hero's "weather front": a slow, domain-warped noise field in the site's own palette
// (cloud white, Tampa-sunset coral/amber, radar blue) that bends toward the pointer.
// Rendered at half resolution: the field is soft, so the upscale is invisible and the GPU cost tiny.

export type GLHandle = { start(): void; stop(): void; pointer(x: number, y: number): void; dispose(): void };

const frag = /* glsl */ `
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uPointer;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv * vec2(uRes.x / uRes.y, 1.0) * 1.6;
    float t = uTime * 0.04;
    vec2 toPointer = (uPointer - uv) * vec2(uRes.x / uRes.y, 1.0);
    float pull = exp(-dot(toPointer, toPointer) * 6.0);
    vec2 q = vec2(fbm(p + t), fbm(p - t + 4.2));
    float n = fbm(p + 2.2 * q + toPointer * pull * 0.9 + vec2(t * 1.5, -t));

    vec3 cloud = vec3(0.965, 0.969, 0.984);
    vec3 coral = vec3(1.0, 0.416, 0.302);
    vec3 amber = vec3(1.0, 0.690, 0.231);
    vec3 sky = vec3(0.302, 0.486, 1.0);

    // warm front from the top right, cool front from the bottom left, kept pale so text stays readable
    float warm = smoothstep(0.35, 0.95, n) * smoothstep(0.15, 1.0, uv.x * 0.7 + uv.y * 0.6);
    float cool = smoothstep(0.4, 1.0, 1.0 - n) * smoothstep(0.2, 1.0, (1.0 - uv.x) * 0.8 + (1.0 - uv.y) * 0.5);
    vec3 col = cloud;
    col = mix(col, mix(coral, amber, q.x), warm * 0.34);
    col = mix(col, sky, cool * 0.22);
    col = mix(col, amber, pull * 0.12);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export function mountField(canvas: HTMLCanvasElement, onFirstFrame: () => void): GLHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(0.5);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = { uTime: { value: 0 }, uRes: { value: new Vector2(1, 1) }, uPointer: { value: new Vector2(0.7, 0.6) } };
  const material = new ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, depthTest: false });
  const geometry = new PlaneGeometry(2, 2);
  scene.add(new Mesh(geometry, material));

  const target = new Vector2(0.7, 0.6);
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
    uniforms.uRes.value.set(Math.max(1, r.width), Math.max(1, r.height));
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let first = true;
  let t0 = performance.now() - 20000; // start mid-flow, not from the noise origin
  const frame = (now: number) => {
    uniforms.uTime.value = (now - t0) / 1000;
    uniforms.uPointer.value.lerp(target, 0.06);
    renderer.render(scene, camera);
    if (first) {
      first = false;
      onFirstFrame();
    }
  };
  frame(performance.now());

  return {
    start: () => {
      t0 = performance.now() - uniforms.uTime.value * 1000;
      renderer.setAnimationLoop(frame);
    },
    stop: () => renderer.setAnimationLoop(null),
    pointer: (x, y) => target.set(x, 1 - y),
    dispose: () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
