"use client";

import { useEffect, useRef } from "react";

// The only client component on the page. It loads scene.js (three.js plus DOM wiring) after hydration and hands it the
// .bp root; everything else is server-rendered markup that scene.js finds by id and class.
export function SceneCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    import("./scene").then(({ startBlueprint }) => {
      const root = canvas.current?.closest<HTMLElement>(".bp");
      if (!cancelled && root) stop = startBlueprint(root);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return <canvas id="gl" ref={canvas} aria-hidden="true" />;
}
