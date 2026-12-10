"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { GLHandle } from "./field";

let gpu: boolean | null = null;

/**
 * WebGL2 on a real GPU. Software rasterizers (SwiftShader, llvmpipe, Basic Render) would spend
 * seconds of main thread on every frame, so on those the static pictures stay instead.
 */
function webglOk(): boolean {
  if (gpu !== null) return gpu;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return (gpu = false);
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return (gpu = !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name));
  } catch {
    return (gpu = false);
  }
}

/**
 * Mounts a WebGL scene only once `enabled` (motion allowed, warm, near the screen) and keeps it;
 * the loop runs only while `running`. three.js arrives through the dynamic import inside `mount`,
 * so it never weighs on first paint. `ready` flips after the first frame, for a fade-in over the
 * static fallback underneath.
 */
export function useGL<H extends GLHandle>(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  mount: (canvas: HTMLCanvasElement, onFirstFrame: () => void) => Promise<H>,
  enabled: boolean,
  running: boolean,
) {
  const handle = useRef<H | null>(null);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const mountRef = useRef(mount);
  useEffect(() => {
    mountRef.current = mount; // the latest closure, so values that arrive late (a loaded font) reach the mount
  });

  useEffect(() => {
    if (!enabled || handle.current || !canvasRef.current || !webglOk()) return;
    let live = true;
    const canvas = canvasRef.current;
    mountRef.current(canvas, () => live && setReady(true))
      .then((h) => {
        if (!live) return h.dispose();
        handle.current = h;
        setMounted(true);
      })
      .catch(() => {}); // no WebGL: the static picture stays
    return () => {
      live = false;
    };
  }, [enabled, canvasRef]);

  useEffect(() => {
    const h = handle.current;
    if (!h) return;
    if (running) h.start();
    else h.stop();
  }, [running, mounted]);

  useEffect(
    () => () => {
      handle.current?.dispose();
      handle.current = null;
    },
    [],
  );

  return { handle, ready };
}
