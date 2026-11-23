"use client";

import { useEffect, useRef, useState } from "react";

// Hosts the /v3 hero: a fixed WebGL canvas, the text that scroll fades over it, and the loader.
// The scene (./scene.js) drives every [data-v3] element below by the scroll; three.js loads on the client only.
const big = "m-0 font-display font-extrabold leading-[.92] tracking-[-0.01em] [font-stretch:125%] [&_em]:font-light [&_em]:not-italic";
const mono = "font-plex text-[.74rem] font-medium uppercase leading-[1.4] tracking-[.1em] text-white/72";
const boxed = "inline-block border border-white/75 px-[.14em] pt-[.02em] pb-[.07em]";
const TAGLINE = ["I", "build", "the", "#systems", "behind", "the", "apps", "people", "_rely", "_on", "every", "day."];

const Hero = () => {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    if (!document.createElement("canvas").getContext("webgl2")) {
      setState("failed");
      return;
    }
    import("./scene").then(({ startHero }) => {
      if (cancelled || !canvas.current || !root.current) return;
      stop = startHero({ canvas: canvas.current, root: root.current, base: "/v3", onReady: () => setState("ready"), onError: () => setState("failed") });
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <div ref={root} className="relative bg-[#0E36F0] font-plex text-white">
      <canvas ref={canvas} aria-hidden="true" className="fixed inset-0 z-0 block size-full" />
      <div className="pointer-events-none fixed inset-0 z-[2]">
        <div data-v3="hero" className="absolute inset-y-0 left-[max(16px,4vw)] right-4 grid content-start gap-4 pt-[84px] md:right-auto md:max-w-[min(720px,60vw)] md:content-center md:pt-0">
          <p className={mono}>Backend engineer · Jakarta, Indonesia (UTC+7)</p>
          <h1 className={`${big} text-[clamp(2.8rem,8.4vw,8rem)]`}>
            <span className={boxed}>Bandana</span>
            <br />
            Abdillah<span className="text-[#FF6B3D]">.</span>
          </h1>
        </div>
        <div data-v3="cue" className={`${mono} absolute bottom-6 left-[max(16px,4vw)] after:mt-2.5 after:block after:h-9 after:w-px after:origin-top after:bg-white motion-safe:after:animate-[v3-cue_1.8s_ease-in-out_infinite]`}>
          Scroll
        </div>
        <div data-v3="tagline" className="absolute inset-y-0 left-[max(16px,4vw)] right-4 grid content-start gap-[18px] pt-[84px] opacity-0 md:right-auto md:max-w-[min(760px,50vw)] md:content-center md:pt-0">
          <p className={mono}>What I do</p>
          <p className={`${big} text-[clamp(2rem,4.8vw,4.6rem)] leading-[1.02]`}>
            {TAGLINE.map((w, i) => {
              const word = w.replace(/^[#_]/, "");
              const cls = `w inline-block opacity-0 ${w[0] === "#" ? boxed : ""} ${w[0] === "_" ? "font-light" : ""}`;
              return (
                <span key={i}>
                  <span className={cls}>{word}</span>{" "}
                </span>
              );
            })}
          </p>
        </div>
        <div data-v3="locked" className="absolute bottom-[12vh] left-[max(16px,4vw)] opacity-0">
          <p className={`${big} text-[clamp(2.6rem,9vw,8rem)]`}>
            Locked <em>in.</em>
          </p>
        </div>
        <div data-v3="welcome" className="absolute inset-0 grid place-content-center gap-3 text-center opacity-0">
          <p className={mono}>You are now</p>
          <p className={`${big} text-[clamp(2rem,6vw,5rem)]`}>
            Inside <em>my head.</em>
          </p>
        </div>
        <div data-v3="flash" className="absolute inset-0 bg-white opacity-0" />
        <span data-v3="scene" aria-hidden="true" className={`${mono} absolute right-[max(16px,4vw)] bottom-6`}>
          01 · Thinking
        </span>
      </div>

      {/* the scroll the hero plays over */}
      <div data-v3="track" className="relative z-[1] h-[820svh]" aria-hidden="true" />

      {/* the mind state comes next; this holds its place */}
      <section className="relative z-[4] grid min-h-svh place-content-center gap-3.5 bg-[#08123F] p-4 text-center">
        <p className={mono}>03 · Inside my head</p>
        <p className={`${big} text-[clamp(1.8rem,5vw,3.6rem)]`}>
          The mind state <em>is next.</em>
        </p>
      </section>

      {state === "loading" && (
        <div aria-hidden="true" className="fixed inset-0 z-[60] grid place-content-center bg-[#0E36F0]">
          <span className={mono}>Loading model…</span>
        </div>
      )}
    </div>
  );
};

export default Hero;
